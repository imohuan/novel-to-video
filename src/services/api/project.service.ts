import { BaseApiService } from "./base.service";

export interface Project {
  name: string;
  description?: string;
  storyText?: string;
}

class ProjectService extends BaseApiService {
  async list(): Promise<string[]> {
    return this.get("/projects");
  }

  async getById(projectName: string): Promise<any> {
    return this.get(`/projects/${projectName}`);
  }

  async add(data: Project): Promise<any> {
    return this.post("/projects", data);
  }

  async update(projectName: string, data: Partial<Project>): Promise<any> {
    return this.put(`/projects/${projectName}`, data);
  }

  async del(projectName: string): Promise<void> {
    return this.delete(`/projects/${projectName}`);
  }
}

export const projectService = new ProjectService();
