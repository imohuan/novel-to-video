import { BaseApiService } from "./base.service";
import { API_BASE_URL, resolveStaticUrl } from "@/config";

export interface CreateVideoTaskData {
  projectName: string;
  partName: string;
  shotNumber: string;
  videoPrompt: string;
  imageUrl?: string;
  duration?: string;
}

export interface VideoTask {
  id: string;
  status: string;
  progress?: number;
  videoUrl?: string;
  error?: string;
}

class VideoService extends BaseApiService {
  async createTask(data: CreateVideoTaskData): Promise<VideoTask> {
    return this.post("/videos/generate", data);
  }

  async getTaskStatus(taskId: string): Promise<VideoTask> {
    const task = await this.get<VideoTask>(`/tasks/${taskId}`);
    // 将相对URL转换为完整URL
    if (task.videoUrl) {
      task.videoUrl = resolveStaticUrl(task.videoUrl);
    }
    return task;
  }

  async listTasks(): Promise<VideoTask[]> {
    const tasks = await this.get<VideoTask[]>("/tasks?type=video");
    // 将相对URL转换为完整URL
    return tasks
      .map((task) => ({
        ...task,
        videoUrl: task.videoUrl ? resolveStaticUrl(task.videoUrl) : undefined,
      }))
      .reverse();
  }

  getTaskStream(taskId: string): string {
    return `${API_BASE_URL}/videos/generate/${taskId}/stream`;
  }
}

export const videoService = new VideoService();
