import { ref } from "vue";

export interface StackImage {
  id: number;
  url: string;
  rotation: number;
  uploadId?: string; // 上传后的文件ID
}

export interface ImageStackConfig {
  // 堆叠状态下的旋转角度数组
  stackRotations: number[];
  // 展开状态下的间隔距离（px）
  expandedSpacing: number;
  // 堆叠状态下的偏移距离（px）
  stackedOffset: number;
}

const defaultConfig: ImageStackConfig = {
  stackRotations: [-15, 8, 18, -12, 15],
  expandedSpacing: 60,
  stackedOffset: 2,
};

const uploadUrlRegexp = /\/static\/uploads\/([a-z0-9A-Z]+)\.(png|jpg|jpeg|webp)/i;

export function useImageStack(config: Partial<ImageStackConfig> = {}) {
  const finalConfig = { ...defaultConfig, ...config };
  const images = ref<StackImage[]>([]);
  const isExpanded = ref(false);
  const hoveredIndex = ref<number | null>(null);
  const isDragging = ref(false); // 新增：拖拽状态

  function addImage(url: string, uploadId?: string) {
    const rotation = finalConfig.stackRotations[images.value.length % finalConfig.stackRotations.length] ?? 0;

    // 从 URL 中提取 uploadId（如果未提供）
    // 示例: /static/uploads/7f64512d6cb9d193afb42e05084ad5565f35082cf5b39d50a3f5db17a050faa8.png
    if (!uploadId) {
      const match = url.match(uploadUrlRegexp);
      if (match) {
        uploadId = match[1];
      }
    }

    images.value.push({
      id: Date.now(),
      url,
      rotation,
      uploadId,
    });
  }

  function getUploadIds(): string[] {
    return images.value.filter((img) => img.uploadId).map((img) => img.uploadId!);
  }

  function removeImage(index: number) {
    images.value.splice(index, 1);
    // 删除后，重新分配所有图片的旋转角度
    // 这样可以确保图片的旋转角度与它们的新位置匹配
    images.value.forEach((img, i) => {
      img.rotation = finalConfig.stackRotations[i % finalConfig.stackRotations.length] ?? 0;
    });
  }

  function handleMouseEnter() {
    isExpanded.value = true;
  }

  function handleMouseLeave() {
    // 如果正在拖拽，不要折叠
    if (isDragging.value) {
      return;
    }
    isExpanded.value = false;
    hoveredIndex.value = null;
  }

  function handleCardHover(index: number) {
    if (isExpanded.value) {
      hoveredIndex.value = index;
    }
  }

  function handleCardLeave() {
    hoveredIndex.value = null;
  }

  function setDragging(dragging: boolean) {
    isDragging.value = dragging;
    if (!dragging) {
      handleMouseLeave();
    }
  }

  function clearImages() {
    images.value = [];
    isExpanded.value = false;
    hoveredIndex.value = null;
  }

  return {
    images,
    isExpanded,
    hoveredIndex,
    isDragging,
    config: finalConfig,
    addImage,
    removeImage,
    getUploadIds,
    clearImages,
    handleMouseEnter,
    handleMouseLeave,
    handleCardHover,
    handleCardLeave,
    setDragging,
  };
}
