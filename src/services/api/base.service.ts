import { API_BASE_URL } from "@/config";

export const API_BASE = API_BASE_URL;

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export class BaseApiService {
  protected async handleResponse<T = any>(res: Response): Promise<T> {
    if (!res.ok) {
      const error = await res.json().catch(() => ({ error: "Request failed" }));
      throw new Error(error.error || error.message || "Request failed");
    }

    // 检查响应是否有内容
    const text = await res.text();
    if (!text || text.trim() === "") {
      return undefined as T;
    }

    try {
      const json: ApiResponse<T> = JSON.parse(text);
      if (!json.success) {
        throw new Error(json.error || json.message || "Request failed");
      }
      return json.data as T;
    } catch (e) {
      // 如果不是 JSON 格式，直接返回文本
      return text as T;
    }
  }

  protected async get<T = any>(path: string): Promise<T> {
    const res = await fetch(`${API_BASE}${path}`);
    return this.handleResponse<T>(res);
  }

  protected async post<T = any>(path: string, body?: any): Promise<T> {
    const res = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: body instanceof FormData ? {} : { "Content-Type": "application/json" },
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
    return this.handleResponse<T>(res);
  }

  protected async put<T = any>(path: string, body?: any): Promise<T> {
    const res = await fetch(`${API_BASE}${path}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return this.handleResponse<T>(res);
  }

  protected async delete<T = any>(path: string): Promise<T> {
    const res = await fetch(`${API_BASE}${path}`, {
      method: "DELETE",
    });
    return this.handleResponse<T>(res);
  }
}
