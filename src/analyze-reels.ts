import { createPartFromUri, createUserContent } from "@google/genai";
import z from "zod/v3";
import zodToJsonSchema from "zod-to-json-schema";
import { GeminiUtils } from "./utils/gemini.utils";
import { uploadFiles } from "./upload-files";
import { ChromaUtils } from "./utils/chroma.utils";

const chromaUtils = new ChromaUtils();
const geminiUtils = new GeminiUtils();

const analysisSchema = z.object({
  nicheSummary: z
    .string()
    .describe(
      "A detailed paragraph describing the content niches and topics this creator focuses on. Include specific themes, subjects, and areas of expertise evident from their videos.",
    ),
  styleSummary: z
    .string()
    .describe(
      "A detailed paragraph describing the creator's production style, editing techniques, presentation approach, tone, pacing, and visual aesthetics.",
    ),
  targetAudienceSummary: z
    .string()
    .describe(
      "A detailed paragraph describing the type of audience that would watch this creator's content. Include demographics, interests, motivations, pain points, and psychographics of the ideal viewer.",
    ),
});

export type AnalysisResult = z.infer<typeof analysisSchema>;

export async function analyzeReels(
  glob: string,
): Promise<{ result: AnalysisResult; timeTakenMs: number }> {
  const files = await uploadFiles(glob);

  if (files.length === 0) {
    throw new Error(`No files found matching glob: ${glob}`);
  }

  console.log(`[INFO] Analyzing ${files.length} files...`);

  const start = performance.now();
  const generateResult = await geminiUtils.generateContent({
    model: "gemini-2.5-flash",
    contents: createUserContent([
      ...files.map((file) => createPartFromUri(file.uri, file.mimeType)),
      `Analyze these instagram reels and provide a detailed profile of the creator.

Provide:
1. nicheSummary: A detailed paragraph describing the content niches and topics this creator focuses on. Include specific themes, subjects, and areas of expertise evident from their videos.
2. styleSummary: A detailed paragraph describing the creator's production style, editing techniques, presentation approach, tone, pacing, and visual aesthetics.
3. targetAudienceSummary: A detailed paragraph describing the type of audience that would watch this creator's content. Include demographics, interests, motivations, pain points, and psychographics of the ideal viewer.

Be descriptive and specific. The summaries should capture the essence of the creator's content in a way that enables meaningful comparison with other creators through vector embeddings.`,
    ]),
    config: {
      responseMimeType: "application/json",
      responseJsonSchema: zodToJsonSchema(analysisSchema),
    },
  });
  const timeTakenMs = performance.now() - start;

  if (!generateResult.success) {
    throw new Error(`Failed to generate summaries: ${generateResult.error}`);
  }

  const analysisResult = analysisSchema.safeParse(
    JSON.parse(generateResult.data.text as string),
  );

  if (!analysisResult.success) {
    throw new Error(`Failed to parse analysis result: ${analysisResult.error}`);
  }

  const loadResult = await chromaUtils.loadDocuments([
    {
      collectionName: "niche-summaries",
      documents: [analysisResult.data.nicheSummary],
      metadatas: [{ username: "arunairr" }],
    },
    {
      collectionName: "style-summaries",
      documents: [analysisResult.data.styleSummary],
      metadatas: [{ username: "arunairr" }],
    },
    {
      collectionName: "target-audience-summaries",
      documents: [analysisResult.data.targetAudienceSummary],
      metadatas: [{ username: "arunairr" }],
    },
  ]);

  if (!loadResult.success) {
    throw new Error(
      `Failed to load documents into chroma: ${loadResult.error}`,
    );
  }

  return { result: analysisResult.data, timeTakenMs };
}

// CLI
if (import.meta.main) {
  const glob = process.argv[2];
  if (!glob) {
    console.error("Usage: bun src/analyze-reels.ts <glob>");
    console.error("Example: bun src/analyze-reels.ts './reels/*.mp4'");
    process.exit(1);
  }

  const { result, timeTakenMs } = await analyzeReels(glob);

  const timestamp = Date.now();
  const outputPath = `.metadata/${timestamp}.json`;

  (await Bun.file(".metadata").exists()) || (await Bun.$`mkdir -p .metadata`);
  await Bun.write(outputPath, JSON.stringify(result, null, 2));

  console.log(`\nNiche Summary:
${result.nicheSummary}

Style Summary:
${result.styleSummary}

Target Audience Summary:
${result.targetAudienceSummary}
\n`);

  console.log(
    `Output saved to ${outputPath} (time taken: ${(timeTakenMs / 1000).toFixed(2)}s)`,
  );
}
