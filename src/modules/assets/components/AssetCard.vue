<template>
  <div
    class="group flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all hover:shadow-md"
  >
    <!-- 使用 ResourceCard 组件 -->
    <ResourceCard
      :resource="{
        id: asset.id,
        type: asset.type,
        url: asset.url,
        name: asset.name,
        size: asset.size,
        duration: asset.duration,
      }"
      :selectable="false"
      :show-info="false"
      :clickable="false"
      :enable-fullscreen="true"
      :aspect-ratio="asset.type === 'audio' && selectedType !== 'all' ? 'aspect-16/5' : 'aspect-square'"
      image-object-fit="cover"
      card-class="border-0 rounded-none"
    >
      <!-- 顶部按钮：类型标签和删除按钮 -->
      <template #top-actions>
        <!-- 类型标签 - hover时隐藏 -->
        <div
          class="absolute top-2 right-2 z-10 rounded bg-black/60 px-2 py-1 text-xs font-bold text-white backdrop-blur transition-opacity group-hover/card:opacity-0"
        >
          {{ typeLabel }}
        </div>

        <!-- 删除按钮 - hover时显示 -->
        <button
          class="absolute top-2 right-2 z-10 flex h-8 w-8 items-center justify-center rounded-lg bg-black/50 text-white opacity-0 backdrop-blur-sm transition-all group-hover/card:opacity-100 hover:bg-black/60 hover:text-red-500"
          @click.stop="emit('delete')"
          title="删除素材"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            <line x1="10" y1="11" x2="10" y2="17"></line>
            <line x1="14" y1="11" x2="14" y2="17"></line>
          </svg>
        </button>
      </template>

      <!-- 底部按钮：音频播放控制 -->
      <template #bottom-actions>
        <!-- 音频播放按钮 -->
        <button
          v-if="asset.type === AssetType.AUDIO"
          class="absolute top-1/2 left-1/2 z-20 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-indigo-600 text-white opacity-0 shadow-xl transition-all group-hover/card:opacity-100 hover:scale-110 hover:bg-indigo-700"
          @click.stop="emit('toggle-audio')"
        >
          <PlayArrowOutlined v-if="!isPlaying" class="size-8" />
          <PauseOutlined v-else class="size-8" />
        </button>
        <audio
          v-if="asset.type === AssetType.AUDIO"
          :ref="(el) => emit('set-audio-ref', el as HTMLAudioElement)"
          :src="asset.url"
          loop
        />
      </template>
    </ResourceCard>

    <!-- 信息区域 -->
    <div class="p-4 py-2" @click="emit('click')">
      <!-- 关键信息 -->
      <div class="flex items-center gap-3 text-xs text-slate-400">
        <span class="flex items-center gap-1">
          <StorageOutlined class="size-3.5" />
          {{ formatFileSize(asset.size) }}
        </span>
        <span v-if="displayDimensions" class="flex items-center gap-1">
          <AspectRatioOutlined class="size-3.5" />
          {{ displayDimensions.width }}×{{ displayDimensions.height }}
        </span>
      </div>

      <!-- 标签 -->
      <div v-if="asset.tags && asset.tags.length > 0" class="mt-3 flex flex-wrap gap-1.5">
        <span
          v-for="tag in asset.tags.slice(0, 2)"
          :key="tag"
          class="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
        >
          {{ tag }}
        </span>
        <span v-if="asset.tags.length > 2" class="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-400">
          +{{ asset.tags.length - 2 }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from "vue";
import type { Asset } from "@/types";
import { AssetType } from "@/types";
import ResourceCard from "@/components/ResourceCard.vue";
import { StorageOutlined, AspectRatioOutlined, PlayArrowOutlined, PauseOutlined } from "@vicons/material";

const props = defineProps<{
  asset: Asset;
  isPlaying?: boolean;
  selectedType?: string;
}>();

const emit = defineEmits<{
  click: [];
  delete: [];
  "toggle-video": [];
  "toggle-audio": [];
  "set-video-ref": [el: HTMLVideoElement];
  "set-audio-ref": [el: HTMLAudioElement];
}>();

const mediaDimensions = ref<{ width: number; height: number } | null>(null);

const typeLabel = computed(() => {
  const typeMap = {
    [AssetType.IMAGE]: "图片",
    [AssetType.VIDEO]: "视频",
    [AssetType.AUDIO]: "音频",
    [AssetType.MODEL]: "3D模型",
  };
  return typeMap[props.asset.type] || "未知";
});

const displayDimensions = computed(() => {
  // 优先使用从媒体元素获取的尺寸
  if (mediaDimensions.value) {
    return mediaDimensions.value;
  }
  // 其次使用 asset 中的 dimensions
  if (props.asset.dimensions) {
    return props.asset.dimensions;
  }
  return null;
});

onMounted(() => {
  // 如果是图片或视频，获取实际尺寸
  if (props.asset.type === AssetType.IMAGE && props.asset.url) {
    loadImageDimensions(props.asset.url);
  } else if (props.asset.type === AssetType.VIDEO && props.asset.url) {
    loadVideoDimensions(props.asset.url);
  }
});

function loadImageDimensions(url: string) {
  const img = new Image();
  img.onload = () => {
    mediaDimensions.value = {
      width: img.naturalWidth,
      height: img.naturalHeight,
    };
  };
  img.src = url;
}

function loadVideoDimensions(url: string) {
  const video = document.createElement("video");
  video.onloadedmetadata = () => {
    mediaDimensions.value = {
      width: video.videoWidth,
      height: video.videoHeight,
    };
  };
  video.src = url;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}
</script>
