// ============ Icon Types ============

// 图标信息
export interface IconInfo {
  name: string; // 图标名称
  component: unknown; // 图标组件
}

// ============ Studio Types ============

// 镜头信息
export interface Shot {
  id: string;
  shotNumber: string;
  type: string;
  description: string;
  visualPrompts: string;
  audio: string;
  videoPrompt?: string;
  imageUrl?: string;
}

// 分段信息
export interface Segment {
  id: string;
  title: string;
  manuscript: string;
  shots: Shot[];
}

// 项目信息
export interface Project {
  id: string; // 文件夹名称
  name: string;
  description: string;
  artStyle: string;
  totalWords: number;
  lastEdited: string;
  segments: Segment[];
}

// 全局视图枚举
export enum GlobalView {
  PROJECTS = "projects",
  SETUP = "setup",
  EDITOR = "editor",
  CHARACTERS = "characters",
  ASSETS = "assets",
  SETTINGS = "settings",
  RESOURCE_GENERATOR = "resource-generator",
}

// 视图模式枚举
export enum ViewMode {
  MANUSCRIPT = "manuscript",
  STORYBOARD = "storyboard",
}

// 分镜布局枚举
export enum StoryboardLayout {
  LIST = "list",
  GRID = "grid",
}

// 组合模式枚举
export enum GridMode {
  SINGLE = "single", // 单图模式
  GRID_2X2 = "2x2", // 2x2 模式
  GRID_3X3 = "3x3", // 3x3 模式
}

// API 响应接口
export interface ApiStoryboardItem {
  shot_number: string;
  camera_direction: string;
  story_content: string;
  image_prompt: string;
  video_prompt: string;
  narration_dialogue: string;
  audio_music: string;
}

// 角色资源接口
export interface CharacterResource {
  id: string;
  type: "image" | "video" | "audio";
  url: string;
  name: string;
  size: number;
  duration?: number; // for video/audio
  thumbnailUrl?: string; // for video
  createdAt: string;
}

// 角色音频接口
export interface CharacterAudio {
  id: string;
  name: string;
  url: string;
  duration: string;
  quality: string;
  size: number;
  createdAt: string;
}

// 角色接口
export interface Character {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  referenceImages?: string[];
  resources?: CharacterResource[]; // 支持多个视频、图片等资源
  audioData?: CharacterAudio[]; // 音频数据
  prompt?: string;
  createdAt: string;
  updatedAt: string;
}

// 角色生成请求
export interface CharacterGenerationRequest {
  name: string;
  prompt: string;
  referenceImages: File[];
}

// 角色生成状态
export interface CharacterGenerationStatus {
  status: "idle" | "uploading" | "generating" | "success" | "error";
  progress: number;
  message?: string;
  imageUrl?: string;
}

// ============ Event Types ============

export type Events = {
  "icon:selected": IconInfo;
  "project:selected": Project;
  "segment:selected": string;
  "shot:updated": Shot;
  "shot:deleted": string;
};

// 素材类型枚举
export enum AssetType {
  IMAGE = "image",
  VIDEO = "video",
  AUDIO = "audio",
  MODEL = "model",
}

// 素材接口
export interface Asset {
  id: string;
  name: string;
  type: AssetType;
  url: string;
  thumbnailUrl?: string;
  size: number;
  duration?: number; // 视频/音频时长（秒）
  dimensions?: { width: number; height: number }; // 图片/视频尺寸
  tags?: string[];
  description?: string;
  createdAt: string;
  updatedAt: string;
}
