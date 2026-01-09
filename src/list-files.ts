import { ai } from "./ai";

export async function listFiles() {
  return (await ai.files.list()).page.map((file) => ({
    name: file.name,
    state: file.state,
    uri: file.uri,
    mime: file.mimeType,
    displayName: file.displayName,
  }));
}

// CLI
if (import.meta.main) {
  const files = await listFiles();
  console.log(JSON.stringify(files, null, 2));
}
