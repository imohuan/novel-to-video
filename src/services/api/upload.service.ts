import { BaseApiService } from "./base.service";

export interface UploadResult {
  id: string;
  url: string;
  filename: string;
  originalName: string;
  size: number;
  mimeType: string;
  hash: string;
  isDuplicate: boolean;
}

class UploadService extends BaseApiService {
  async uploadFile(formData: FormData): Promise<UploadResult> {
    return this.post("/upload", formData);
  }

  async uploadBatch(formData: FormData): Promise<UploadResult[]> {
    return this.post("/upload/batch", formData);
  }

  async getFilePaths(ids: string[]): Promise<{ id: string; path: string }[]> {
    const response = await this.post("/upload/paths", { ids });
    return response.paths;
  }
}

export const uploadService = new UploadService();
