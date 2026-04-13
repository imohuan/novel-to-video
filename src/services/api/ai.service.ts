import { BaseApiService } from "./base.service";

export interface GeneratePromptData {
  type: string;
  context: string;
  requirements?: string;
}

export interface OptimizePromptData {
  prompt: string;
  type: string;
}

class AiService extends BaseApiService {
  async generatePrompt(data: GeneratePromptData): Promise<any> {
    return this.post("/ai/prompts/generate", data);
  }

  async optimizePrompt(data: OptimizePromptData): Promise<any> {
    return this.post("/ai/prompts/optimize", data);
  }
}

export const aiService = new AiService();
