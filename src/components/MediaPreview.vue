<template>
  <div ref="containerRef" class="inline-block h-full w-full">
    <!-- 媒体容器 -->
    <div
      class="relative h-full w-full overflow-hidden transition-opacity"
      :class="{
        'cursor-pointer hover:opacity-90': !disableClick,
      }"
      @click="handleThumbnailClick"
    >
      <div class="h-full w-full">
        <slot v-if="isVisible" :openFullscreen="openFullscreen" :isFullscreen="false">
          <div class="h-full w-full">
            <!-- 加载中状态 -->
            <div v-if="imageLoading && !imageError" class="flex h-full w-full items-center justify-center bg-gray-100">
              <div class="flex flex-col items-center gap-3">
                <div class="h-10 w-10 animate-spin rounded-full border-4 border-gray-300 border-t-blue-500"></div>
                <div class="text-sm text-gray-500">加载中...</div>
              </div>
            </div>
            <!-- 默认插槽：图片预览 -->
            <img
              v-if="src && !imageError"
              :src="src"
              :alt="alt"
              :class="{ 'pointer-events-none': disableDrag }"
              class="block h-full w-full object-cover select-none"
              @error="handleImageError"
              @load="handleImageLoad"
            />
            <!-- 图片加载失败状态 -->
            <div
              v-if="imageError"
              @click.stop
              class="flex h-full w-full flex-col items-center justify-center bg-red-50 p-4"
            >
              <div class="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
                <svg class="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  ></path>
                </svg>
              </div>
              <div class="mb-2 text-base font-medium text-gray-700">生成失败</div>
              <div class="flex items-center gap-2">
                <div class="text-center text-sm text-red-500">{{ errorMessage || "图片加载失败" }}</div>
                <div v-if="src" class="max-w-full truncate text-sm text-gray-400">
                  <a :href="src" target="_blank" class="font-mono font-bold text-red-400 underline">Go</a>
                </div>
              </div>
            </div>
          </div>
        </slot>
        <div v-else class="h-100"></div>
      </div>
    </div>

    <!-- 全屏预览遮罩 -->
    <Teleport to="body">
      <Transition name="fade">
        <div
          v-if="fullscreen"
          class="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50"
          @click="handleOverlayClick"
          @wheel.prevent="handleWheel"
        >
          <!-- 关闭按钮 - 右上角 -->
          <button
            class="fixed top-5 right-5 z-[10001] flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-white/10 text-white backdrop-blur-md transition-all duration-200 hover:scale-110 hover:bg-white/20"
            @click="closeFullscreen"
            aria-label="关闭"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>

          <!-- 图片容器 - 支持缩放和平移 -->
          <div
            ref="imageContainerRef"
            class="absolute inset-0 flex items-center justify-center overflow-hidden pb-16 select-none"
            @mousedown="handleMouseDown"
            @mousemove="handleMouseMove"
            @mouseup="handleMouseUp"
            @mouseleave="handleMouseUp"
            @click.stop
            :style="{ cursor: isDragging ? 'grabbing' : 'grab' }"
          >
            <div :style="imageStyle" class="pointer-events-none flex items-center justify-center">
              <slot name="fullscreen">
                <!-- 全屏插槽：默认使用相同内容 -->
                <img
                  v-if="src"
                  :src="src"
                  :alt="alt"
                  class="block max-h-none max-w-none object-contain select-none"
                  draggable="false"
                  @error="handleImageError"
                  @load="handleImageLoad"
                />
              </slot>
            </div>
          </div>

          <!-- 底部工具栏 -->
          <div
            class="pointer-events-none fixed right-0 bottom-0 left-0 z-[10000] flex items-center justify-center pb-4"
            @click.stop
          >
            <div
              class="pointer-events-auto flex items-center gap-1.5 rounded-lg bg-white/10 px-4 py-2 backdrop-blur-xl"
            >
              <!-- 缩放控制 -->
              <button
                class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border-0 bg-white/10 text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:translate-y-0"
                @click="zoomOut"
                :disabled="scale <= minScale"
                title="缩小 (-)"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="8" y1="11" x2="14" y2="11"></line>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
              </button>

              <!-- 缩放比例显示 -->
              <div
                class="flex h-8 min-w-[48px] items-center justify-center rounded-md bg-white/5 px-2 text-xs font-semibold text-white"
              >
                {{ Math.round(scale * 100) }}%
              </div>

              <button
                class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border-0 bg-white/10 text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:translate-y-0"
                @click="zoomIn"
                :disabled="scale >= maxScale"
                title="放大 (+)"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="11" y1="8" x2="11" y2="14"></line>
                  <line x1="8" y1="11" x2="14" y2="11"></line>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
              </button>

              <div class="mx-1 h-5 w-px bg-white/20"></div>

              <!-- 重置按钮 -->
              <button
                class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border-0 bg-white/10 text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20 active:translate-y-0"
                @click="resetTransform"
                title="重置 (R)"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"></path>
                  <path d="M21 3v5h-5"></path>
                  <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"></path>
                  <path d="M3 21v-5h5"></path>
                </svg>
              </button>

              <!-- 适应屏幕 -->
              <button
                class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border-0 bg-white/10 text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20 active:translate-y-0"
                @click="fitToScreen"
                title="适应屏幕 (F)"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path
                    d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"
                  ></path>
                </svg>
              </button>

              <div class="mx-1 h-5 w-px bg-white/20"></div>

              <!-- 下载按钮 -->
              <button
                class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border-0 bg-white/10 text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20 active:translate-y-0"
                @click="downloadImage"
                title="下载 (D)"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="7 10 12 15 17 10"></polyline>
                  <line x1="12" y1="15" x2="12" y2="3"></line>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from "vue";
import { useEventListener } from "@vueuse/core";

interface Props {
  src?: string;
  alt?: string;
  disableClick?: boolean;
  disableDrag?: boolean;
  errorMessage?: string;
}

const props = withDefaults(defineProps<Props>(), {
  alt: "媒体预览",
  disableClick: false,
  disableDrag: true,
  errorMessage: "",
});

const imageError = ref(false);
const imageLoading = ref(true);
const imageLoaded = ref(false);

const handleImageError = (e: Event) => {
  // console.error("图片加载失败:", props.src, e);
  imageError.value = true;
  imageLoading.value = false;
  imageLoaded.value = false;
};

const handleImageLoad = () => {
  // console.log("图片加载成功:", props.src);
  imageError.value = false;
  imageLoading.value = false;
  imageLoaded.value = true;
};

// 监听 src 变化，重置加载状态
watch(
  () => props.src,
  (newSrc) => {
    if (newSrc) {
      // console.log("图片 URL 变化，重置加载状态:", newSrc);
      imageError.value = false;
      imageLoading.value = true;
      imageLoaded.value = false;
    }
  },
);

defineSlots<{
  default(props: { openFullscreen: () => void; isFullscreen: boolean }): any;
  fullscreen(): any;
}>();

const containerRef = ref<HTMLDivElement>();
const isVisible = ref(false);
const fullscreen = ref(false);
const scale = ref(1);
const translateX = ref(0);
const translateY = ref(0);
const isDragging = ref(false);
const dragStartX = ref(0);
const dragStartY = ref(0);
const imageContainerRef = ref<HTMLDivElement>();

// 缩放限制
const minScale = 0.1;
const maxScale = 10;
const zoomStep = 0.05;

// 是否正在缩放（用于禁用过渡动画）
const isZooming = ref(false);

// 图片样式
const imageStyle = computed(() => ({
  transform: `translate(${translateX.value}px, ${translateY.value}px) scale(${scale.value})`,
  transition: isDragging.value || isZooming.value ? "none" : "transform 0.2s ease-out",
  transformOrigin: "center center",
}));

const openFullscreen = () => {
  fullscreen.value = true;
  document.body.style.overflow = "hidden";
  // 延迟一帧以确保图片已渲染
  setTimeout(() => {
    fitToScreen();
  }, 50);
};

const closeFullscreen = () => {
  fullscreen.value = false;
  document.body.style.overflow = "";
  resetTransform();
};

const resetTransform = () => {
  scale.value = 1;
  translateX.value = 0;
  translateY.value = 0;
};

// 导出函数供外部调用
defineExpose({
  openFullscreen,
});

const fitToScreen = () => {
  if (!imageContainerRef.value) return;

  // 重置到默认状态
  scale.value = 1;
  translateX.value = 0;
  translateY.value = 0;

  // 获取容器内的第一个子元素（transform div）
  const transformDiv = imageContainerRef.value.querySelector("div");
  if (transformDiv) {
    // 等待一帧让 DOM 更新
    requestAnimationFrame(() => {
      const containerRect = imageContainerRef.value!.getBoundingClientRect();
      const contentRect = transformDiv.getBoundingClientRect();

      // 计算适应屏幕的缩放比例
      const scaleX = (containerRect.width * 0.9) / contentRect.width;
      const scaleY = (containerRect.height * 0.9) / contentRect.height;
      const newScale = Math.min(scaleX, scaleY, 1); // 不超过原始大小

      scale.value = newScale;
    });
  }
};

const zoomIn = () => {
  if (scale.value < maxScale) {
    const newScale = Math.min(scale.value + zoomStep, maxScale);
    scale.value = newScale;
  }
};

const zoomOut = () => {
  if (scale.value > minScale) {
    const newScale = Math.max(scale.value - zoomStep, minScale);
    scale.value = newScale;
  }
};

// 以鼠标位置为中心缩放
const handleWheel = (e: WheelEvent) => {
  if (!imageContainerRef.value) return;

  isZooming.value = true;

  const delta = e.deltaY > 0 ? -zoomStep : zoomStep;
  const newScale = Math.max(minScale, Math.min(maxScale, scale.value + delta));

  if (newScale === scale.value) {
    isZooming.value = false;
    return;
  }

  // 获取容器的位置和尺寸
  const rect = imageContainerRef.value.getBoundingClientRect();

  // 鼠标在容器中的位置
  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;

  // 容器中心点
  const centerX = rect.width / 2;
  const centerY = rect.height / 2;

  // 鼠标相对于当前图片中心的偏移（考虑当前的 translate）
  const offsetX = mouseX - centerX - translateX.value;
  const offsetY = mouseY - centerY - translateY.value;

  // 缩放比例
  const scaleRatio = newScale / scale.value;

  // 新的 translate 值：保持鼠标指向的点在缩放前后位置不变
  translateX.value = mouseX - centerX - offsetX * scaleRatio;
  translateY.value = mouseY - centerY - offsetY * scaleRatio;

  scale.value = newScale;

  // 延迟重置 isZooming，避免闪烁
  setTimeout(() => {
    isZooming.value = false;
  }, 50);
};

// 拖拽功能
const handleMouseDown = (e: MouseEvent) => {
  if (e.button !== 0) return; // 只响应左键
  isDragging.value = true;
  dragStartX.value = e.clientX - translateX.value;
  dragStartY.value = e.clientY - translateY.value;
};

const handleMouseMove = (e: MouseEvent) => {
  if (!isDragging.value) return;
  translateX.value = e.clientX - dragStartX.value;
  translateY.value = e.clientY - dragStartY.value;
};

const handleMouseUp = () => {
  isDragging.value = false;
};

const handleThumbnailClick = () => {
  if (!props.disableClick) {
    openFullscreen();
  }
};

const handleOverlayClick = (e: MouseEvent) => {
  // 只有点击背景时才关闭
  if (e.target === e.currentTarget) {
    closeFullscreen();
  }
};

// 下载图片
const downloadImage = () => {
  if (!props.src) return;

  const link = document.createElement("a");
  link.href = props.src;
  link.download = props.alt || "image";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// 键盘快捷键
const handleKeydown = (e: KeyboardEvent) => {
  if (!fullscreen.value) return;

  switch (e.key) {
    case "Escape":
      closeFullscreen();
      break;
    case "+":
    case "=":
      e.preventDefault();
      zoomIn();
      break;
    case "-":
    case "_":
      e.preventDefault();
      zoomOut();
      break;
    case "r":
    case "R":
      e.preventDefault();
      resetTransform();
      break;
    case "f":
    case "F":
      e.preventDefault();
      fitToScreen();
      break;
    case "d":
    case "D":
      e.preventDefault();
      downloadImage();
      break;
  }
};

// 懒加载：使用 Intersection Observer
onMounted(() => {
  if (!containerRef.value) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          isVisible.value = true;
          // 一旦可见就停止观察
          observer.disconnect();
        }
      });
    },
    {
      rootMargin: "100px", // 在可视区域外扩展 100px
      threshold: 0,
    },
  );

  observer.observe(containerRef.value);

  // 清理函数
  onUnmounted(() => {
    observer.disconnect();
  });
});

// 使用 VueUse 监听全局事件
useEventListener(document, "keydown", handleKeydown);

// 监听鼠标滚轮事件（只在全屏时生效）
useEventListener(
  document,
  "wheel",
  (e: WheelEvent) => {
    if (!fullscreen.value) return;

    e.preventDefault();
    handleWheel(e);
  },
  { passive: false },
);

// 组件卸载时恢复 body overflow
onUnmounted(() => {
  document.body.style.overflow = "";
});
</script>

<style scoped>
/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
