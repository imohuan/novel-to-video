import { ref } from "vue";
import { assetService } from "@/services/api/";
import { useToast } from "@/composables/useToast";

export function useAssetUpload(onUploadComplete?: () => Promise<void>) {
  const { warning, success, error } = useToast();

  const isDragging = ref(false);
  const uploading = ref(false);
  const uploadProgress = ref(0);
  const uploadQueue = ref<File[]>([]);
  const fileInputRef = ref<HTMLInputElement | null>(null);

  function handleDragOver(e: DragEvent) {
    e.preventDefault();
    isDragging.value = true;
  }

  function handleDragLeave(e: DragEvent) {
    e.preventDefault();
    if (e.target === e.currentTarget) {
      isDragging.value = false;
    }
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    isDragging.value = false;

    const files = Array.from(e.dataTransfer?.files || []);
    if (files.length > 0) {
      processFiles(files);
    }
  }

  function triggerFileInput() {
    fileInputRef.value?.click();
  }

  function handleFileSelect(e: Event) {
    const target = e.target as HTMLInputElement;
    const files = Array.from(target.files || []);
    if (files.length > 0) {
      processFiles(files);
    }
    target.value = "";
  }

  function validateFile(file: File): boolean {
    const isImage = file.type.startsWith("image/");
    const isVideo = file.type.startsWith("video/");
    const isAudio = file.type.startsWith("audio/");

    if (!isImage && !isVideo && !isAudio) {
      console.warn(`不支持的文件类型: ${file.name}`);
      return false;
    }

    const maxSize = 500 * 1024 * 1024;
    if (file.size > maxSize) {
      console.warn(`文件过大: ${file.name}`);
      return false;
    }

    return true;
  }

  /**
   * 从视频提取首帧作为缩略图
   */
  async function extractVideoFrame(file: File): Promise<Blob | null> {
    return new Promise((resolve) => {
      const video = document.createElement("video");
      video.muted = true;
      video.playsInline = true;
      video.crossOrigin = "anonymous";

      const url = URL.createObjectURL(file);
      video.src = url;

      video.onloadedmetadata = () => {
        // 跳转到0.1秒处（避免黑屏）
        video.currentTime = 0.1;
      };

      video.onseeked = () => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;

          const ctx = canvas.getContext("2d");
          if (!ctx) {
            URL.revokeObjectURL(url);
            resolve(null);
            return;
          }

          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

          canvas.toBlob(
            (blob) => {
              URL.revokeObjectURL(url);
              resolve(blob);
            },
            "image/jpeg",
            0.85,
          );
        } catch (err) {
          console.error("提取视频帧失败:", err);
          URL.revokeObjectURL(url);
          resolve(null);
        }
      };

      video.onerror = () => {
        console.error("视频加载失败");
        URL.revokeObjectURL(url);
        resolve(null);
      };
    });
  }

  /**
   * 压缩图片
   */
  async function compressImage(file: File, maxWidth = 800, quality = 0.85): Promise<Blob | null> {
    return new Promise((resolve) => {
      const img = new Image();
      const url = URL.createObjectURL(file);

      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          let { width, height } = img;

          // 按比例缩放
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext("2d");
          if (!ctx) {
            URL.revokeObjectURL(url);
            resolve(null);
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);

          canvas.toBlob(
            (blob) => {
              URL.revokeObjectURL(url);
              resolve(blob);
            },
            "image/jpeg",
            quality,
          );
        } catch (err) {
          console.error("压缩图片失败:", err);
          URL.revokeObjectURL(url);
          resolve(null);
        }
      };

      img.onerror = () => {
        console.error("图片加载失败");
        URL.revokeObjectURL(url);
        resolve(null);
      };

      img.src = url;
    });
  }

  async function processFiles(files: File[]) {
    const validFiles = files.filter(validateFile);

    if (validFiles.length === 0) {
      warning("没有有效的文件可上传");
      return;
    }

    uploadQueue.value = validFiles;
    await uploadFiles(validFiles);
  }

  async function uploadFiles(files: File[]) {
    uploading.value = true;
    uploadProgress.value = 0;

    try {
      const totalFiles = files.length;
      let completedFiles = 0;
      const failedFiles: string[] = [];

      for (const file of files) {
        try {
          const isVideo = file.type.startsWith("video/");
          const isImage = file.type.startsWith("image/");

          let thumbnail: Blob | null = null;

          // 如果是视频，提取首帧
          if (isVideo) {
            thumbnail = await extractVideoFrame(file);
          }
          // 如果是图片，生成压缩缩略图
          else if (isImage) {
            thumbnail = await compressImage(file);
          }

          await assetService.upload(file, thumbnail);
          completedFiles++;
          uploadProgress.value = Math.round((completedFiles / totalFiles) * 100);
        } catch (err) {
          console.error(`上传失败: ${file.name}`, err);
          failedFiles.push(file.name);
        }
      }

      // 刷新资源列表
      if (onUploadComplete) {
        await onUploadComplete();
      }

      if (failedFiles.length === 0) {
        success(`成功上传 ${completedFiles} 个文件！`);
      } else {
        warning(
          `上传完成：成功 ${completedFiles} 个，失败 ${failedFiles.length} 个\n失败文件：${failedFiles.join(", ")}`,
        );
      }

      return { success: true, completedFiles, failedFiles };
    } catch (err) {
      console.error("上传过程出错:", err);
      error("上传失败，请检查网络连接或联系管理员");
      return { success: false, completedFiles: 0, failedFiles: [] };
    } finally {
      uploading.value = false;
      uploadProgress.value = 0;
      uploadQueue.value = [];
    }
  }

  return {
    isDragging,
    uploading,
    uploadProgress,
    uploadQueue,
    fileInputRef,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    triggerFileInput,
    handleFileSelect,
  };
}
