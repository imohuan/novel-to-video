# 配置说明

## 环境变量配置

项目使用环境变量来配置 API 和静态资源的基础 URL。

### 配置文件

在项目根目录创建 `.env` 文件（可以复制 `.env.example`）：

```bash
# API 基础 URL
VITE_API_BASE_URL=http://localhost:3000/api

# 静态资源基础 URL（用于拼接后端返回的相对路径）
VITE_STATIC_BASE_URL=http://localhost:3000
```

### 配置项说明

- **VITE_API_BASE_URL**: 后端 API 的基础地址，所有 API 请求都会使用这个地址作为前缀
- **VITE_STATIC_BASE_URL**: 静态资源的基础地址，用于拼接后端返回的相对路径（如图片、视频等）

### 生产环境配置

在生产环境中，需要修改这些环境变量为实际的服务器地址：

```bash
VITE_API_BASE_URL=https://your-domain.com/api
VITE_STATIC_BASE_URL=https://your-domain.com
```

### 使用方式

配置文件位于 `src/config/index.ts`，提供了以下功能：

1. **API_BASE_URL**: API 基础地址
2. **STATIC_BASE_URL**: 静态资源基础地址
3. **resolveStaticUrl()**: 工具函数，用于将相对 URL 转换为完整 URL

所有服务（asset、image、video）都会自动使用这些配置来处理 URL。
