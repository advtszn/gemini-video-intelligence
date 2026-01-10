import { GeminiUtils } from "./utils/gemini.utils";

const geminiUtils = new GeminiUtils();

export async function listFiles() {
  const listFilesResult = await geminiUtils.listFiles();

  if (!listFilesResult.success) {
    throw new Error(`[ERROR] Failed to list files: ${listFilesResult.error}`);
  }

  return listFilesResult.data;
}

// CLI
if (import.meta.main) {
  const files = await listFiles();
  console.log(JSON.stringify(files, null, 2));
}
