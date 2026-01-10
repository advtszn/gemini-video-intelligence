import { listFiles } from "./list-files";
import { GeminiUtils } from "./utils/gemini.utils";

const geminiUtils = new GeminiUtils();

export async function pruneFiles() {
  const files = await listFiles();

  for (const file of files) {
    const deleteResult = await geminiUtils.deleteFile(file.name as string);

    if (!deleteResult.success) {
      throw new Error(`[ERROR] Failed to delete file: ${deleteResult.error}`);
    }

    console.log(`[INFO] Deleted file ${file.name}`);
  }
  return files.length;
}

// CLI
if (import.meta.main) {
  const count = await pruneFiles();
  console.log(`[INFO] Pruned ${count} files`);
}
