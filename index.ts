import {
  createPartFromUri,
  createUserContent,
  GoogleGenAI,
} from "@google/genai";
import z from "zod/v3";
import zodToJsonSchema from "zod-to-json-schema";

const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_GEMINI_API_KEY,
});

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

async function listFiles() {
  const listResponse = await ai.files.list();

  for await (const file of listResponse) {
    console.log({
      name: file.name,
      state: file.state,
      uri: file.uri,
      mime: file.mimeType,
    });
  }
}

// console.log(await listFiles());

// const file = await ai.files.upload({
//   // file: "https://scontent-ams2-1.cdninstagram.com/o1/v/t16/f2/m86/AQPOHXjMa1qhWdkzNkybrQ3KQlegtNpncH-0-3cvtQ84bMP5xDfZ3SQzk7tbhpS2grlSHbAhbi84UylFjMu1Z4OxVpRRwz33MKZoa-s.mp4?stp=dst-mp4&efg=eyJxZV9ncm91cHMiOiJbXCJpZ193ZWJfZGVsaXZlcnlfdnRzX290ZlwiXSIsInZlbmNvZGVfdGFnIjoidnRzX3ZvZF91cmxnZW4uY2xpcHMuYzIuMzYwLmJhc2VsaW5lIn0&_nc_cat=102&vs=2599923783534738_4003133446&_nc_vs=HBksFQIYUmlnX3hwdl9yZWVsc19wZXJtYW5lbnRfc3JfcHJvZC9CMjQ4N0Q5N0YwMDhEMkY2MzFDQTNDMzUzNDkzNUFCOV92aWRlb19kYXNoaW5pdC5tcDQVAALIARIAFQIYR2lnX3hwdl9yZWVsc19wZXJtYW5lbnRfc3JfcHJvZC8xMTM5Mzk4MDc3NDIzNDU1XzYwMTA0OTc5NjgxMDU5MDc1NTMubXA0FQICyAESACgAGAAbABUAACbGhPv6veqXQBUCKAJDMywXQD3XCj1wo9cYEmRhc2hfYmFzZWxpbmVfM192MREAdf4HZeadAQA%3D&_nc_rid=d22fd4edc4&ccb=9-4&oh=00_AfrRWZZBYRuvw_ddc32hAku9r__P7OJ4f2JZDvpsrIjw6w&oe=696120C4&_nc_sid=d885a2",
//   file: "./Instagram Video.mp4",
//   config: { mimeType: "video/mp4" },
// });

const res = await ai.models.generateContent({
  model: "gemini-2.5-flash",
  contents: createUserContent([
    createPartFromUri(
      "https://generativelanguage.googleapis.com/v1beta/files/19fgw3xmbehi",
      "video/mp4",
    ),
    `Analyze this video and provide a detailed profile of the creator.

Provide:
1. nicheSummary: A detailed paragraph describing the content niches and topics this creator focuses on. Include specific themes, subjects, and areas of expertise evident from their videos.
2. styleSummary: A detailed paragraph describing the creator's production style, editing techniques, presentation approach, tone, pacing, and visual aesthetics.
3. targetAudienceSummary: A detailed paragraph describing the type of audience that would watch this creator's content. Include demographics, interests, motivations, pain points, and psychographics of the ideal viewer.

Be descriptive and specific. The summaries should capture the essence of the creator's content in a way that enables meaningful comparison with other creators through vector embeddings.`,
  ]),
  config: {
    responseJsonSchema: zodToJsonSchema(analysisSchema),
  },
});

console.log(res.text);
