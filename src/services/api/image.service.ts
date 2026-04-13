import { BaseApiService } from "./base.service";
import { API_BASE_URL } from "@/config";

export interface CreateImageTaskData {
  prompt: string;
  referenceImageIds?: string[];
  model: string;
  options?: any;
}

export interface ImageTask {
  id: string;
  status: string;
  progress?: number;
  error?: string;
}

class ImageService extends BaseApiService {
  async createTask(data: CreateImageTaskData): Promise<ImageTask> {
    return this.post("/images/generate", data);
  }

  async getTaskStatus(taskId: string): Promise<ImageTask> {
    const task = await this.get<ImageTask>(`/tasks/${taskId}`);
    return task;
  }

  async listTasks(page: number = 1, pageSize: number = 20): Promise<ImageTask[]> {
    const tasks = await this.get<ImageTask[]>(`/tasks?type=image&page=${page}&pageSize=${pageSize}`);
    // 将相对URL转换为完整URL
    return tasks.reverse();
  }

  getTaskStream(taskId: string): string {
    return `${API_BASE_URL}/images/generate/${taskId}/stream`;
  }

  async deleteTask(taskId: string): Promise<void> {
    await this.delete(`/images/${taskId}`);
  }
}

export const imageService = new ImageService();
