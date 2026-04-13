/**
 * 应用配置
 */

// API 基础 URL
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";

// 静态资源基础 URL（用于拼接后端返回的相对路径）
export const STATIC_BASE_URL = import.meta.env.VITE_STATIC_BASE_URL || "http://localhost:3000";

// 请求超时时间（毫秒）
export const REQUEST_TIMEOUT = 30000;

// 是否启用请求日志
export const ENABLE_REQUEST_LOG = import.meta.env.DEV;

/**
 * 布局配置
 */
// 页面内容区域最大宽度
export const CONTENT_MAX_WIDTH = "max-w-7xl";

/**
 * 将相对URL转换为完整URL
 * @param relativeUrl 相对URL，如 /static/images/xxx.jpg
 * @returns 完整URL
 */
export function resolveStaticUrl(relativeUrl: string | undefined): string {
  if (!relativeUrl) return "";

  // 如果已经是完整URL，直接返回
  if (relativeUrl.startsWith("http://") || relativeUrl.startsWith("https://")) {
    return relativeUrl;
  }

  // 拼接基础URL
  return `${STATIC_BASE_URL}${relativeUrl.startsWith("/") ? "" : "/"}${relativeUrl}`;
}
