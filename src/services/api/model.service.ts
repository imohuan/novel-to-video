import { BaseApiService } from "./base.service";

export interface ModelParameter {
  id: string;
  label: string;
  type: "ratio" | "resolution" | "duration" | "custom";
  options?: Array<{
    id: string;
    label: string;
    value?: any;
    isPremium?: boolean;
    vw?: string;
    vh?: string;
  }>;
  defaultValue?: string;
}

export interface ModelConfig {
  id: string;
  name: string;
  fullName: string;
  desc: string;
  driver: string;
  color: string;
  isNew: boolean;
  iconHtml?: string;
  parameters: ModelParameter[];
}

export interface GenerationType {
  id: string;
  label: string;
  icon: string;
  models: ModelConfig[];
}

class ModelService extends BaseApiService {
  /**
   * 获取所有生成类型和模型配置
   */
  async getAll(): Promise<GenerationType[]> {
    return this.get<GenerationType[]>("/models");
  }
}

export const modelService = new ModelService();
