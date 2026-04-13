import { BaseApiService } from "./base.service";

export interface SettingsData {
  openai?: {
    baseUrl?: string;
    apiKey?: string;
    models?: string[];
  };
  imageGeneration?: {
    model?: string;
    defaultSize?: string;
    defaultQuality?: string;
  };
  videoGeneration?: {
    defaultDuration?: number;
    defaultAspectRatio?: string;
  };
}

class SettingsService extends BaseApiService {
  async getSettings(): Promise<any> {
    return this.get("/settings");
  }

  async update(settings: SettingsData): Promise<any> {
    return this.put("/settings", settings);
  }

  async testConnection(baseUrl: string, apiKey: string): Promise<any> {
    return this.post("/settings/test-connection", { baseUrl, apiKey });
  }

  async reset(): Promise<any> {
    return this.post("/settings/reset");
  }
}

export const settingsService = new SettingsService();
