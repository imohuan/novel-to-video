<template>
  <div
    :class="[
      'group/card relative overflow-hidden rounded-xl border transition-all',
      selectable && isSelected
        ? 'border-[#1313ec] ring-2 ring-[#1313ec]/20'
        : 'border-slate-200 hover:border-slate-300 dark:border-slate-700',
      clickable ? 'cursor-pointer' : '',
      cardClass,
    ]"
    @click="handleClick"
  >
    <!-- 选择指示器 -->
    <div v-if="selectable" class="absolute top-2 right-2 z-10">
      <div
        :class="[
          'flex size-6 items-center justify-center rounded-full border-2 shadow-sm transition-all',
          isSelected
            ? 'border-[#1313ec] bg-[#1313ec]'
            : 'border-white bg-white/90 backdrop-blur-sm dark:border-slate-600 dark:bg-slate-800/90',
        ]"
      >
        <CheckOutlined v-if="isSelected" class="size-4 text-white" />
      </div>
    </div>

    <!-- 自定义顶部操作按钮插槽 -->
    <slot name="top-actions" />

    <!-- 预览区域 -->
    <div :class="['relative', aspectRatio]">
      <!-- 图片预览 -->
      <template v-if="resource.type === 'image'">
        <MediaPreview :src="resourceUrl" :alt="resource.name" :disable-click="!enableFullscreen">
          <template #default="{ openFullscreen }">
            <img
              :src="resourceUrl"
              :alt="resource.name"
              :class="[
                'h-full w-full',
                imageObjectFit === 'cover'
                  ? 'object-cover'
                  : imageObjectFit === 'contain'
                    ? 'object-contain'
                    : 'object-fill',
              ]"
              @click.stop="enableFullscreen && openFullscreen()"
              @load="onImageLoad"
            />
          </template>
        </MediaPreview>
      </template>

      <!-- 视频预览 -->
      <template v-else-if="resource.type === 'video'">
        <MediaPreview :disable-click="!enableFullscreen" class="h-full w-full">
          <template #default="{ openFullscreen, isFullscreen }">
            <div
              v-if="!isFullscreen"
              class="relative h-full w-full bg-slate-900"
              :class="enableFullscreen ? 'cursor-pointer' : ''"
              @click.stop="enableFullscreen && openFullscreen()"
            >
              <!-- 视频首帧 -->
              <video
                :src="resourceUrl"
                :class="[
                  'h-full w-full',
                  imageObjectFit === 'cover'
                    ? 'object-cover'
                    : imageObjectFit === 'contain'
                      ? 'object-contain'
                      : 'object-fill',
                ]"
                preload="metadata"
                @loadedmetadata="onVideoLoad"
              />

              <!-- 播放按钮覆盖层 -->
              <div
                v-if="showPlayButton"
                class="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition-opacity group-hover/card:opacity-100"
              >
                <div class="rounded-full bg-black/60 p-3 backdrop-blur-sm transition-transform hover:scale-110">
                  <PlayArrowOutlined class="size-8 text-white" />
                </div>
              </div>

              <!-- 时长标签 -->
              <div
                v-if="resource.duration && showDuration"
                class="absolute right-2 bottom-2 rounded bg-black/80 px-2 py-1 text-xs font-bold text-white"
              >
                {{ formatDuration(resource.duration) }}
              </div>
            </div>
          </template>
          <template #fullscreen>
            <video
              :src="resourceUrl"
              controls
              autoplay
              muted
              class="pointer-events-auto max-h-full max-w-full object-contain"
              @click.stop=""
            />
          </template>
        </MediaPreview>
      </template>

      <!-- 音频预览 -->
      <template v-else-if="resource.type === 'audio'">
        <div
          class="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#1313ec]/5 via-[#1313ec]/10 to-[#1313ec]/5"
        >
          <!-- 背景装饰波纹 -->
          <div class="absolute inset-0 opacity-30">
            <div
              class="absolute top-1/2 left-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 animate-pulse rounded-full bg-[#1313ec]/20 blur-2xl"
            ></div>
            <div
              class="absolute top-1/2 left-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 animate-pulse rounded-full bg-[#1313ec]/30 blur-xl"
              style="animation-delay: 0.5s"
            ></div>
          </div>

          <!-- 音频波形可视化 -->
          <div class="relative z-10 flex items-center gap-1">
            <div
              v-for="i in 24"
              :key="i"
              :class="['w-1 rounded-full bg-[#1313ec] transition-all duration-300']"
              :style="{
                height: `${20 + Math.sin(i * 0.5) * 15}px`,
                opacity: 0.3 + Math.sin(i * 0.3) * 0.3,
                animationDelay: `${i * 0.05}s`,
              }"
              class="animate-audio-wave"
            ></div>
          </div>
        </div>
      </template>

      <!-- 自定义预览插槽 -->
      <slot name="preview" :resource="resource" :dimensions="dimensions" />
    </div>

    <!-- 底部信息区域 -->
    <div v-if="showInfo" class="bg-slate-50 p-2 dark:bg-slate-800/50">
      <!-- 自定义信息插槽 -->
      <slot name="info" :resource="resource" :dimensions="dimensions" :formatFileSize="formatFileSize">
        <!-- 默认信息显示 -->
        <div class="flex items-center gap-3 text-xs text-slate-400">
          <span v-if="showSize" class="flex items-center gap-1">
            <StorageOutlined class="size-3.5" />
            {{ formatFileSize(resource.size) }}
          </span>
          <span v-if="showDimensions && dimensions" class="flex items-center gap-1">
            <AspectRatioOutlined class="size-3.5" />
            {{ dimensions.width }}×{{ dimensions.height }}
          </span>
          <span
            v-if="resource.type === 'audio' && (audioDuration || resource.duration) && showDuration"
            class="flex items-center gap-1"
          >
            <AccessTimeOutlined class="size-3.5" />
            {{ formatDuration(audioDuration || resource.duration || 0) }}
          </span>
        </div>
      </slot>
    </div>

    <!-- 自定义底部操作按钮插槽 -->
    <slot name="bottom-actions" :resource="resource" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import MediaPreview from "@/components/MediaPreview.vue";
import {
  CheckOutlined,
  StorageOutlined,
  AspectRatioOutlined,
  PlayArrowOutlined,
  GraphicEqOutlined,
  AccessTimeOutlined,
} from "@vicons/material";

interface Resource {
  id: string;
  type: "image" | "video" | "audio";
  url: string;
  name: string;
  size: number;
  duration?: number;
  [key: string]: any;
}

interface Props {
  resource: Resource;
  // 选择相关
  selectable?: boolean;
  isSelected?: boolean;
  // 显示控制
  showInfo?: boolean;
  showSize?: boolean;
  showDimensions?: boolean;
  showDuration?: boolean;
  showPlayButton?: boolean;
  // 交互控制
  clickable?: boolean;
  enableFullscreen?: boolean;
  // 样式控制
  aspectRatio?: string;
  imageObjectFit?: "cover" | "contain" | "fill";
  cardClass?: string;
  // URL 解析函数
  urlResolver?: (url: string) => string;
}

const props = withDefaults(defineProps<Props>(), {
  selectable: false,
  isSelected: false,
  showInfo: true,
  showSize: true,
  showDimensions: true,
  showDuration: true,
  showPlayButton: true,
  clickable: true,
  enableFullscreen: true,
  aspectRatio: "aspect-9/16",
  imageObjectFit: "cover",
  cardClass: "",
  urlResolver: (url: string) => url,
});

const emit = defineEmits<{
  click: [resource: Resource];
  dimensionsLoad: [dimensions: { width: number; height: number }];
}>();

const dimensions = ref<{ width: number; height: number } | null>(null);
const audioDuration = ref<number | null>(null);

const resourceUrl = computed(() => props.urlResolver(props.resource.url));

onMounted(() => {
  // 自动加载图片或视频的尺寸
  if (props.resource.type === "image" && props.showDimensions) {
    loadImageDimensions();
  }
  // 自动加载音频时长
  if (props.resource.type === "audio") {
    loadAudioDuration();
  }
});

function loadImageDimensions() {
  const img = new Image();
  img.onload = () => {
    dimensions.value = {
      width: img.naturalWidth,
      height: img.naturalHeight,
    };
    emit("dimensionsLoad", dimensions.value);
  };
  img.src = resourceUrl.value;
}

function loadAudioDuration() {
  const audio = new Audio();
  audio.onloadedmetadata = () => {
    audioDuration.value = audio.duration;
  };
  audio.onerror = () => {
    console.warn("Failed to load audio duration for:", resourceUrl.value);
  };
  audio.src = resourceUrl.value;
}

function onImageLoad(event: Event) {
  const img = event.target as HTMLImageElement;
  if (img.naturalWidth && img.naturalHeight) {
    dimensions.value = {
      width: img.naturalWidth,
      height: img.naturalHeight,
    };
    emit("dimensionsLoad", dimensions.value);
  }
}

function onVideoLoad(event: Event) {
  const video = event.target as HTMLVideoElement;
  if (video.videoWidth && video.videoHeight) {
    dimensions.value = {
      width: video.videoWidth,
      height: video.videoHeight,
    };
    emit("dimensionsLoad", dimensions.value);
  }
}

function handleClick() {
  if (props.clickable) {
    emit("click", props.resource);
  }
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}
</script>

<style scoped>
@keyframes audio-wave {
  0%,
  100% {
    transform: scaleY(0.5);
  }

  50% {
    transform: scaleY(1);
  }
}

.animate-audio-wave {
  animation: audio-wave 1.5s ease-in-out infinite;
}
</style>
