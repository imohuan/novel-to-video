<template>
  <div
    :class="['relative shrink-0 transition-all duration-300', previewMode ? 'h-12 w-12' : 'h-20 w-20']"
    @mouseenter="emit('mouseEnter')"
  >
    <div
      :class="['image-upload-container relative flex items-center', previewMode ? 'h-12 w-auto' : 'h-20 w-auto']"
      @mouseleave="handleContainerMouseLeave"
      @dragenter.prevent="handleDragOver"
      @dragover.prevent="handleDragOver"
      @dragleave.prevent="handleDragLeave"
      @drop.prevent.stop="handleDrop"
    >
      <div
        v-for="(img, index) in images"
        :key="img.id"
        class="image-card absolute cursor-pointer"
        :style="{ ...getCardStyle(index), '--nn': getCardStyle(index).transform }"
        @mouseenter="emit('cardHover', index)"
        @mouseleave="emit('cardLeave')"
      >
        <div class="-bg-amber-100 absolute -right-2 -left-2 h-10" :class="previewMode ? '-top-2' : '-top-4'"></div>
        <button
          v-if="hoveredIndex === index && isExpanded"
          :class="[
            'absolute -right-2 z-50 flex rounded-full bg-gray-800 p-1 text-white shadow-md transition-all hover:bg-black',
            previewMode ? '-top-1' : '-top-2',
          ]"
          @click.stop="emit('removeImage', index)"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            :width="previewMode ? '10' : '12'"
            :height="previewMode ? '10' : '12'"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
        <div
          :class="[
            'overflow-hidden rounded-lg border-2 border-white bg-gray-100 shadow-xl',
            previewMode ? 'h-12 w-10' : 'h-20 w-16',
          ]"
        >
          <MediaPreview :src="img.url" alt="参考图" />
        </div>
      </div>

      <!-- ADD Card -->
      <div class="image-card absolute" :style="getAddButtonStyle">
        <div
          :class="[
            'add-button group flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-white transition-all duration-300 hover:bg-gray-50',
            previewMode ? 'h-12 w-10' : 'h-20 w-16',
            { 'is-empty': images.length === 0, 'is-dragging': isDragging },
          ]"
          @click="triggerUpload"
        >
          <svg
            v-if="!isDragging"
            class="text-gray-400 transition-transform group-hover:scale-125"
            xmlns="http://www.w3.org/2000/svg"
            :width="previewMode ? '16' : '20'"
            :height="previewMode ? '16' : '20'"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M5 12h14" />
            <path d="M12 5v14" />
          </svg>
          <div v-else class="pointer-events-none flex flex-col items-center gap-1">
            <svg
              class="animate-bounce text-blue-500"
              xmlns="http://www.w3.org/2000/svg"
              :width="previewMode ? '20' : '24'"
              :height="previewMode ? '20' : '24'"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" x2="12" y1="15" y2="3" />
            </svg>
            <span v-if="!previewMode" class="text-xs text-blue-500">松开上传</span>
          </div>
        </div>
      </div>
    </div>
    <input ref="fileInputRef" type="file" accept="image/*" multiple class="hidden" @change="handleFileUpload" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { useDropZone } from "@vueuse/core";
import type { StackImage } from "../composables/useImageStack";
import MediaPreview from "@/components/MediaPreview.vue";
import { uploadService } from "@/services/api";

interface Props {
  images: StackImage[];
  isExpanded: boolean;
  hoveredIndex: number | null;
  maxImages?: number;
  previewMode?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  maxImages: 5,
  previewMode: false,
});

const emit = defineEmits<{
  addImage: [url: string, uploadId?: string];
  removeImage: [index: number];
  mouseEnter: [];
  mouseLeave: [];
  cardHover: [index: number];
  cardLeave: [];
  draggingChange: [isDragging: boolean];
}>();

const config = {
  stackRotations: [-15, 8, 18, -12, 15],
  expandedSpacing: 60,
  expandedSpacingPreview: 35, // 预览模式下的间隔
  stackedOffset: 2,
};

const fileInputRef = ref<HTMLInputElement>();
const isUploading = ref(false);
const isDragging = ref(false);
let dragCounter = 0;

// 使用 VueUse 的 useDropZone 监听 document.body 上的拖拽
const { isOverDropZone } = useDropZone(document.body, {
  onDrop: () => {
    // 拖拽放下时，立即重置状态
    // console.log("文件已放下");
  },
});

// 监听 images 数量变化，如果超出 maxImages 则裁剪
watch(
  () => JSON.stringify(props.images),
  () => {
    // 先进行去重：检查是否有重复的 uploadId
    const seenUploadIds = new Set<string>();
    const indicesToRemove: number[] = [];

    // 从后往前遍历（保留最新的，删除旧的重复项）
    for (let i = props.images.length - 1; i >= 0; i--) {
      const img = props.images[i];
      if (img?.uploadId) {
        if (seenUploadIds.has(img.uploadId)) {
          // 发现重复的 uploadId，标记为需要删除
          indicesToRemove.push(i);
        } else {
          seenUploadIds.add(img.uploadId);
        }
      }
    }

    // 从后往前删除重复项（避免索引变化）
    for (const index of indicesToRemove.sort((a, b) => b - a)) {
      emit("removeImage", index);
    }

    // 去重后，如果仍然超出 maxImages，则删除最旧的图片
    const currentLength = props.images.length - indicesToRemove.length;
    if (currentLength > props.maxImages) {
      const excessCount = currentLength - props.maxImages;
      // 从前面开始删除旧的图片，保留最新的图片
      for (let i = 0; i < excessCount; i++) {
        emit("removeImage", 0);
      }
    }
  },
);

// 监听 isOverDropZone 的变化来展开/收起图片堆叠
watch(isOverDropZone, (isOver) => {
  // 只有在容器本身没有拖拽状态时，才根据 body 的拖拽状态来更新
  // 这样可以避免拖拽进入容器内部时造成的闪烁
  if (!isDragging.value) {
    emit("draggingChange", isOver);
  }

  if (isOver) {
    // 设置拖拽状态为 true
    emit("mouseEnter");
  }
  // 拖拽离开时，不立即重置状态，等待鼠标离开组件时再处理
});

function getCardStyle(index: number) {
  const img = props.images[index];
  if (!img) return {};

  // 根据 previewMode 选择间隔距离
  const spacing = props.previewMode ? config.expandedSpacingPreview : config.expandedSpacing;
  // 始终使用图片的旋转信息
  // 如果 img.rotation 为 0 (可能丢失)，则根据 index重新计算
  let rotation = img.rotation || config.stackRotations[index % config.stackRotations.length] || 0;

  if (props.isExpanded) {
    const scale = props.hoveredIndex === index ? 1.1 : 1;
    // hover 时不旋转，非 hover 时保持原有旋转
    const displayRotation = props.hoveredIndex === index ? 0 : rotation;
    return {
      transform: `translateX(${index * spacing}px) rotate(${displayRotation}deg) scale(${scale})`,
      transformOrigin: "center center",
      left: "0px",
      zIndex: props.hoveredIndex === index ? 100 : 10 + index,
      transition: "transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), left 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)",
    };
  }

  // 堆叠状态下，根据图片数量平均分配 30 度范围
  // 例如：3 张图片 -> -15°, 0°, 15°
  // 例如：5 张图片 -> -15°, -7.5°, 0°, 7.5°, 15°
  const totalImages = props.images.length;
  const maxRotation = 15; // 最大旋转角度（30度范围的一半）

  if (totalImages === 1) {
    rotation = 0; // 只有一张图片时不旋转
  } else {
    // 计算当前图片的旋转角度
    // 从 -maxRotation 到 +maxRotation 平均分配
    rotation = -maxRotation + (index / (totalImages - 1)) * (maxRotation * 2);
  }

  rotation = img.rotation;
  return {
    transform: `rotate(${rotation}deg) scale(1)`,
    transformOrigin: "center center",
    left: "10px",
    zIndex: 10 + index,
    transition: "transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), left 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)",
  };
}

const getAddButtonStyle = computed(() => {
  const index = props.images.length;
  const spacing = props.previewMode ? config.expandedSpacingPreview : config.expandedSpacing;

  if (props.isExpanded) {
    // 展开状态下，不使用 hover 状态，避免位置跳动
    return {
      transform: `translateX(${index * spacing}px) rotate(-8deg) scale(1.1)`,
      left: props.images.length === 0 ? "10px" : "0px", // 与图片卡片保持一致
      opacity: "1",
      // zIndex: isDragging.value ? "200" : "10",
      zIndex: "10",
      transition:
        "transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), left 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)",
    };
  }

  // 堆叠状态下，只使用旋转，不使用位置偏移
  // 有图片时 z-index 设为最低，显示在图片后面
  if (index > 0) {
    return {
      transform: "rotate(-8deg)",
      left: "10px",
      opacity: "0.8",
      zIndex: "5",
      transition:
        "transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), left 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)",
    };
  }
  // 没有图片时，添加旋转效果
  return {
    transform: "rotate(-8deg)",
    left: "10px",
    opacity: "0.8",
    zIndex: "10",
    transition:
      "transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), left 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)",
  };
});

function triggerUpload() {
  if (isUploading.value) return;
  fileInputRef.value?.click();
}

function handleContainerMouseLeave() {
  // 鼠标离开容器时，重置拖拽状态并触发父组件的 mouseLeave
  if (isOverDropZone.value === false) {
    // 只有在没有拖拽时才重置状态
    emit("draggingChange", false);
  }
  emit("mouseLeave");
}

async function handleFileUpload(event: Event) {
  const target = event.target as HTMLInputElement;
  const files = target.files;
  if (!files || files.length === 0) return;

  await processFiles(Array.from(files));
  target.value = "";
}

async function processFiles(files: File[]) {
  if (isUploading.value) return;
  isUploading.value = true;

  try {
    // 上传所有选中的文件
    for (const file of files) {
      // 验证文件类型
      if (!file.type.startsWith("image/")) {
        console.warn("跳过非图片文件:", file.name);
        continue;
      }

      // 创建预览URL
      const reader = new FileReader();
      const previewUrl = await new Promise<string>((resolve) => {
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.readAsDataURL(file);
      });

      // 上传文件到服务器
      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", "image");

      try {
        const result = await uploadService.uploadFile(formData);
        // 添加图片，包含上传后的ID
        emit("addImage", previewUrl, result.id);
      } catch (error) {
        console.error("上传图片失败:", error);
        // 即使上传失败，也添加预览（但没有uploadId）
        emit("addImage", previewUrl);
      }
    }
  } finally {
    isUploading.value = false;
  }
}

function handleDragOver(event: DragEvent) {
  event.preventDefault();
  event.stopPropagation();
  // 设置 dropEffect 以允许拖拽
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = "copy";
  }
  if (!isDragging.value) {
    isDragging.value = true;
    dragCounter = 1;
  }
}

function handleDragLeave(event: DragEvent) {
  event.preventDefault();
  event.stopPropagation();
  dragCounter--;
  if (dragCounter === 0) {
    isDragging.value = false;
  }
}

async function handleDrop(event: DragEvent) {
  event.preventDefault();
  event.stopPropagation();
  isDragging.value = false;
  dragCounter = 0;

  const dataTransfer = event.dataTransfer;
  if (!dataTransfer) return;

  // 优先使用 files（本地文件拖拽）
  if (dataTransfer.files && dataTransfer.files.length > 0) {
    await processFiles(Array.from(dataTransfer.files));
    return;
  }

  // 处理从网页拖拽的图片（使用 items API）
  if (dataTransfer.items && dataTransfer.items.length > 0) {
    const files: File[] = [];

    for (let i = 0; i < dataTransfer.items.length; i++) {
      const item = dataTransfer.items[i];
      if (!item) continue;

      // 如果是文件类型
      if (item.kind === "file") {
        const file = item.getAsFile();
        if (file && file.type.startsWith("image/")) {
          files.push(file);
        }
      }
      // 如果是字符串类型（可能是图片URL）
      else if (item.kind === "string" && item.type.match(/^text\/(plain|html|uri-list)$/)) {
        await new Promise<void>((resolve) => {
          item.getAsString(async (str) => {
            // 尝试从HTML或URL中提取图片
            const imgUrl = extractImageUrl(str);
            if (imgUrl) {
              try {
                // 从URL下载图片并转换为File对象
                const file = await urlToFile(imgUrl);
                if (file) {
                  files.push(file);
                }
              } catch (error) {
                console.error("下载图片失败:", error);
              }
            }
            resolve();
          });
        });
      }
    }

    if (files.length > 0) {
      await processFiles(files);
    }
  }
}

// 从字符串中提取图片URL
function extractImageUrl(str: string): string | null {
  // 尝试匹配 <img src="...">
  const imgMatch = str.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (imgMatch && imgMatch[1]) return imgMatch[1];

  // 尝试直接作为URL
  try {
    const url = new URL(str);
    if (url.protocol === "http:" || url.protocol === "https:") {
      return str;
    }
  } catch {
    // 不是有效的URL
  }

  return null;
}

// 从URL下载图片并转换为File对象
async function urlToFile(url: string): Promise<File | null> {
  try {
    const response = await fetch(url);
    const blob = await response.blob();

    // 从URL中提取文件名
    const filename = url.split("/").pop() || "image.jpg";

    return new File([blob], filename, { type: blob.type });
  } catch (error) {
    console.error("URL转File失败:", error);
    return null;
  }
}
</script>

<style scoped>
.add-button.is-dragging {
  border-color: #3b82f6;
  background-color: #eff6ff;
}

@keyframes bounce {
  0%,
  100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(-10px);
  }
}

.animate-bounce {
  animation: bounce 1s infinite;
}
</style>
