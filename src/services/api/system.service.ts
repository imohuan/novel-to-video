import { BaseApiService } from "./base.service";

export interface HealthStatus {
  status: string;
  timestamp: number;
}

class SystemService extends BaseApiService {
  async health(): Promise<HealthStatus> {
    return this.get("/health");
  }
}

export const systemService = new SystemService();
