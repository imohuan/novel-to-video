export interface ImageTaskData {
  prompt: string;
  referenceImageIds?: string[];
  model: string;
  options?: any;
}

export interface ImageTransformResult {
  url: string;
  success: boolean;
  originalFormat?: string;
  error?: string;
}

export interface ImageTaskResult {
  images: ImageTransformResult[];
  processedResponse: string;
}

export interface ImageTask {
  id: string;
  status: "pending" | "processing" | "success" | "error";
  progress: number;
  message?: string;
  error?: string;
  data?: ImageTaskData;
  result?: ImageTaskResult;
  referenceImagePaths: string[];
  imageSize?: { width: number; height: number };
  createdAt?: number;
  updatedAt?: number;
}
