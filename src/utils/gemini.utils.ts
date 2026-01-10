import {
  type ContentEmbedding,
  type DeleteFileResponse,
  type File,
  type FileState,
  type GenerateContentParameters,
  type GenerateContentResponse,
  GoogleGenAI,
} from "@google/genai";
import type { Result } from "../types";

export class GeminiUtils {
  private readonly client: GoogleGenAI;

  constructor() {
    this.client = new GoogleGenAI({
      apiKey: process.env.GOOGLE_GEMINI_API_KEY,
    });
  }

  async uploadFile(
    file: string,
    mimeType: string,
    displayName: string,
  ): Promise<Result<File>> {
    try {
      const data = await this.client.files.upload({
        file: file,
        config: { mimeType, displayName },
      });

      return { success: true, data };
    } catch (err) {
      return {
        success: false,
        error:
          err instanceof Error ? err.message : `Failed to upload file: ${err}`,
      };
    }
  }

  async getFile(name: string): Promise<Result<File>> {
    try {
      const data = await this.client.files.get({ name });

      return { success: true, data };
    } catch (err) {
      return {
        success: false,
        error:
          err instanceof Error ? err.message : `Failed to get file: ${err}`,
      };
    }
  }

  async listFiles(): Promise<
    Result<
      {
        name: string | undefined;
        state: FileState | undefined;
        uri: string | undefined;
        mime: string | undefined;
        displayName: string | undefined;
      }[]
    >
  > {
    try {
      const { page } = await this.client.files.list();

      return {
        success: true,
        data: page.map((file) => ({
          name: file.name,
          state: file.state,
          uri: file.uri,
          mime: file.mimeType,
          displayName: file.displayName,
        })),
      };
    } catch (err) {
      return {
        success: false,
        error:
          err instanceof Error ? err.message : `Failed to get file: ${err}`,
      };
    }
  }

  async deleteFile(name: string): Promise<Result<DeleteFileResponse>> {
    try {
      const data = await this.client.files.delete({ name });
      return { success: true, data };
    } catch (err) {
      return {
        success: false,
        error:
          err instanceof Error ? err.message : `Failed to delete file: ${err}`,
      };
    }
  }

  async generateContent(
    params: GenerateContentParameters,
  ): Promise<Result<GenerateContentResponse>> {
    try {
      const data = await this.client.models.generateContent(params);

      return { success: true, data };
    } catch (err) {
      return {
        success: false,
        error:
          err instanceof Error ? err.message : `Failed to delete file: ${err}`,
      };
    }
  }

  async generateEmbeddings(
    contents: string[],
  ): Promise<Result<ContentEmbedding[]>> {
    try {
      const data = await this.client.models.embedContent({
        contents,
        model: "gemini-embedding-001",
        config: { outputDimensionality: 768 },
      });

      if (!data.embeddings) {
        throw new Error("No embeddings generated");
      }

      return { success: true, data: data.embeddings };
    } catch (err) {
      return {
        success: false,
        error:
          err instanceof Error ? err.message : `Failed to delete file: ${err}`,
      };
    }
  }
}
