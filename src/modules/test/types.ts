// API 端点参数
export interface ApiParam {
  name: string;
  label: string;
}

// Body 配置
export interface BodyConfig {
  type: string;
  label: string;
}

// API 端点
export interface ApiEndpoint {
  id: string;
  group: string;
  name: string;
  method: "GET" | "POST" | "PUT" | "DELETE";
  path: string;
  description: string;
  params?: ApiParam[];
  body?: Record<string, BodyConfig>;
  sampleData?: Record<string, any>;
}

// API 响应
export interface ApiResponse {
  ok: boolean;
  status: number;
  statusText: string;
  time: number;
  data: string;
}

// 请求参数
export type RequestParams = Record<string, string>;

// 请求体
export type RequestBody = Record<string, any>;
