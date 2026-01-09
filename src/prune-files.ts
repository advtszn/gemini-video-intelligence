import { ai } from "./ai";
import { listFiles } from "./list-files";

export async function pruneFiles() {
  const files = await listFiles();
  for (const file of files) {
    await ai.files.delete({ name: file.name as string });
    console.log(`[INFO] Deleted file ${file.name}`);
  }
  return files.length;
}

// CLI
if (import.meta.main) {
  const count = await pruneFiles();
  console.log(`[INFO] Pruned ${count} files`);
}
