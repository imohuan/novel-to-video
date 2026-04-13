/**
 * API 配置
 */

// API 基础 URL
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";

// 请求超时时间（毫秒）
export const REQUEST_TIMEOUT = 30000;

// 是否启用请求日志
export const ENABLE_REQUEST_LOG = import.meta.env.DEV;
