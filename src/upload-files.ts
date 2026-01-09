import { FileState } from "@google/genai";
import { sleep } from "bun";
import { ai } from "./ai";

const MAX_WAIT_MS = 2 * 60 * 1000;
const INITIAL_DELAY_MS = 500;
const MAX_DELAY_MS = 5000;

export async function uploadFile(path: string) {
  const displayName = `reel/${path
    .replace(/\.mp4$/, "")
    .split("/")
    .pop()}`;
  const res = await ai.files.upload({
    file: path,
    config: { mimeType: "video/mp4", displayName },
  });

  let delay = INITIAL_DELAY_MS;
  const start = Date.now();

  while (true) {
    const file = await ai.files.get({ name: res.name as string });
    const state = file.state as FileState;

    console.log(`[INFO] ${path} state: ${state}`);

    if (state === FileState.FAILED) {
      throw new Error(`Failed to process ${path}`);
    }

    if (state === FileState.ACTIVE) break;

    if (Date.now() - start > MAX_WAIT_MS) {
      throw new Error(`Timed out waiting for ${path} to become ACTIVE`);
    }

    await sleep(delay);
    delay = Math.min(delay * 1.5, MAX_DELAY_MS);
  }

  return {
    uri: res.uri as string,
    mimeType: res.mimeType as string,
    displayName: res.displayName as string,
  };
}

export async function uploadFiles(glob: string) {
  const files: { mimeType: string; uri: string; displayName: string }[] = [];
  const paths = new Bun.Glob(glob).scanSync();

  for (const path of paths) {
    const file = await uploadFile(path);
    files.push(file);
  }

  return files;
}

// CLI
if (import.meta.main) {
  const glob = process.argv[2];
  if (!glob) {
    console.error("Usage: bun src/upload-files.ts <glob>");
    console.error("Example: bun src/upload-files.ts './reels/*.mp4'");
    process.exit(1);
  }

  const files = await uploadFiles(glob);
  console.log(JSON.stringify(files, null, 2));
}
