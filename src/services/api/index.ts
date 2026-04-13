// 统一的 API 服务入口
import { projectService } from "./project.service";
import { characterService } from "./character.service";
import { storyboardService } from "./storyboard.service";
import { videoService } from "./video.service";
import { imageService } from "./image.service";
import { assetService } from "./asset.service";
import { uploadService } from "./upload.service";
import { settingsService } from "./settings.service";
import { aiService } from "./ai.service";
import { systemService } from "./system.service";
import { modelService } from "./model.service";

export {
  projectService,
  characterService,
  storyboardService,
  videoService,
  imageService,
  assetService,
  uploadService,
  settingsService,
  aiService,
  systemService,
  modelService,
};

// 导出类型
export type { Project } from "./project.service";
export type { CreateCharacterData, UpdateCharacterData } from "./character.service";
export type { AddShotData, UpdateShotData } from "./storyboard.service";
export type { CreateVideoTaskData, VideoTask } from "./video.service";
export type { CreateImageTaskData, ImageTask } from "./image.service";
export type { UpdateAssetData, AssetListParams, AssetListResponse } from "./asset.service";
export type { UploadResult } from "./upload.service";
export type { SettingsData } from "./settings.service";
export type { GeneratePromptData, OptimizePromptData } from "./ai.service";
export type { HealthStatus } from "./system.service";

// 统一的 API 对象，提供 api.project.add|del|update|list|get 的调用方式
export const api: {
  project: typeof projectService;
  character: typeof characterService;
  storyboard: typeof storyboardService;
  video: typeof videoService;
  image: typeof imageService;
  asset: typeof assetService;
  upload: typeof uploadService;
  settings: typeof settingsService;
  ai: typeof aiService;
  system: typeof systemService;
} = {
  project: projectService,
  character: characterService,
  storyboard: storyboardService,
  video: videoService,
  image: imageService,
  asset: assetService,
  upload: uploadService,
  settings: settingsService,
  ai: aiService,
  system: systemService,
};
