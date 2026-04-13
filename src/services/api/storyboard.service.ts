import { BaseApiService } from "./base.service";
import type { Shot } from "@/types";

export interface AddShotData {
  shot_number: string;
  camera_direction: string;
  story_content: string;
  image_prompt: string;
  video_prompt: string;
  narration_dialogue: string;
  audio_music: string;
}

export interface UpdateShotData {
  camera_direction?: string;
  story_content?: string;
  image_prompt?: string;
  video_prompt?: string;
  imageUrl?: string;
  videoUrl?: string;
  description?: string;
  visualPrompts?: string;
  videoPrompt?: string;
  audio?: string;
}

class StoryboardService extends BaseApiService {
  async list(projectName: string, partName: string): Promise<Shot[]> {
    const data = await this.get(`/projects/${projectName}/parts/${partName}/storyboard`);

    return data.map((item: any, index: number) => ({
      id: `${partName}-${item.shot_number || index}`,
      shotNumber: item.shot_number,
      type: item.camera_direction,
      description: item.story_content,
      visualPrompts: item.image_prompt,
      videoPrompt: item.video_prompt,
      audio: `${item.narration_dialogue}. ${item.audio_music}`,
      imageUrl: undefined,
    }));
  }

  async add(projectName: string, partName: string, data: AddShotData): Promise<any> {
    return this.post(`/projects/${projectName}/parts/${partName}/storyboard`, data);
  }

  async update(projectName: string, partName: string, shotNumber: string, data: UpdateShotData): Promise<any> {
    return this.put(`/projects/${projectName}/parts/${partName}/storyboard/${shotNumber}`, data);
  }

  async del(projectName: string, partName: string, shotNumber: string): Promise<void> {
    return this.delete(`/projects/${projectName}/parts/${partName}/storyboard/${shotNumber}`);
  }

  async regenerateField(projectName: string, partName: string, shotNumber: string, field: string): Promise<any> {
    return this.post(`/projects/${projectName}/parts/${partName}/storyboard/${shotNumber}/regenerate`, { field });
  }

  async updateSummary(projectName: string, partName: string, content: string): Promise<void> {
    return this.put(`/projects/${projectName}/parts/${partName}/summary`, { content });
  }
}

export const storyboardService = new StoryboardService();
