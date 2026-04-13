<template>
  <div>
    <!-- 网格视图 -->
    <div
      v-if="viewMode === 'grid'"
      :class="['grid gap-4', gridCols || 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4']"
    >
      <ResourceCard
        v-for="resource in resources"
        :key="resource.id"
        :resource="resource"
        :selectable="selectable"
        :is-selected="isResourceSelected(resource.id)"
        :show-info="showInfo"
        :show-size="showSize"
        :show-dimensions="showDimensions"
        :show-duration="showDuration"
        :show-play-button="showPlayButton"
        :clickable="clickable"
        :enable-fullscreen="enableFullscreen"
        :aspect-ratio="aspectRatio"
        :image-object-fit="imageObjectFit"
        :card-class="cardClass"
        :url-resolver="urlResolver"
        @click="handleResourceClick"
      >
        <!-- 传递插槽 -->
        <template v-if="$slots['top-actions']" #top-actions>
          <slot name="top-actions" :resource="resource" />
        </template>
        <template v-if="$slots.preview" #preview="{ resource: res, dimensions }">
          <slot name="preview" :resource="res" :dimensions="dimensions" />
        </template>
        <template v-if="$slots.info" #info="{ resource: res, dimensions, formatFileSize }">
          <slot name="info" :resource="res" :dimensions="dimensions" :formatFileSize="formatFileSize" />
        </template>
        <template v-if="$slots['bottom-actions']" #bottom-actions="{ resource: res }">
          <slot name="bottom-actions" :resource="res" />
        </template>
      </ResourceCard>
    </div>

    <!-- 列表视图 -->
    <div v-else-if="viewMode === 'list'" class="space-y-2">
      <div
        v-for="resource in resources"
        :key="resource.id"
        :class="[
          'group/list flex cursor-pointer items-center justify-between rounded-xl border-2 p-4 transition-all',
          selectable && isResourceSelected(resource.id)
            ? 'border-[#1313ec] bg-[#1313ec]/5'
            : 'border-slate-200 hover:border-[#1313ec]/50 dark:border-slate-700',
        ]"
        @click="handleResourceClick(resource)"
      >
        <div class="flex min-w-0 flex-1 items-center gap-4">
          <!-- 选择框 -->
          <div
            v-if="selectable"
            :class="[
              'flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-all',
              isResourceSelected(resource.id)
                ? 'border-[#1313ec] bg-[#1313ec]'
                : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800',
            ]"
          >
            <CheckOutlined v-if="isResourceSelected(resource.id)" class="size-4 text-white" />
          </div>

          <!-- 缩略图 -->
          <div class="size-12 shrink-0 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
            <img
              v-if="resource.type === 'image'"
              :src="urlResolver(resource.url)"
              :alt="resource.name"
              class="h-full w-full object-cover"
            />
            <video
              v-else-if="resource.type === 'video'"
              :src="urlResolver(resource.url)"
              class="h-full w-full object-cover"
              preload="metadata"
            />
            <div v-else class="flex h-full w-full items-center justify-center bg-[#1313ec]/10">
              <GraphicEqOutlined class="size-6 text-[#1313ec]" />
            </div>
          </div>

          <!-- 信息 -->
          <div class="min-w-0 flex-1">
            <slot name="list-info" :resource="resource">
              <h3 class="truncate font-semibold text-slate-900 dark:text-white" :title="resource.name">
                {{ resource.name }}
              </h3>
              <p class="text-sm text-slate-500">
                <span v-if="resource.type === 'audio' && getAudioDuration(resource)">
                  {{ formatDuration(getAudioDuration(resource)!) }} •
                </span>
                {{ formatFileSize(resource.size) }}
              </p>
            </slot>
          </div>
        </div>

        <!-- 列表操作按钮 -->
        <slot name="list-actions" :resource="resource" />
      </div>
    </div>

    <!-- 空状态 -->
    <div v-if="resources.length === 0" class="flex flex-col items-center justify-center py-20">
      <slot name="empty">
        <component :is="emptyIcon" class="mb-4 size-16 text-slate-300 dark:text-slate-700" />
        <p class="text-lg font-medium text-slate-500">{{ emptyText }}</p>
        <p v-if="emptySubtext" class="mt-1 text-sm text-slate-400">{{ emptySubtext }}</p>
      </slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from "vue";
import ResourceCard from "./ResourceCard.vue";
import { CheckOutlined, GraphicEqOutlined, FolderOpenOutlined } from "@vicons/material";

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
  resources: Resource[];
  viewMode?: "grid" | "list";
  // 选择相关
  selectable?: boolean;
  selectedIds?: string[];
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
  gridCols?: string;
  cardClass?: string;
  // 空状态
  emptyText?: string;
  emptySubtext?: string;
  emptyIcon?: any;
  // URL 解析函数
  urlResolver?: (url: string) => string;
}

const props = withDefaults(defineProps<Props>(), {
  viewMode: "grid",
  selectable: false,
  selectedIds: () => [],
  showInfo: true,
  showSize: true,
  showDimensions: true,
  showDuration: true,
  showPlayButton: true,
  clickable: true,
  enableFullscreen: true,
  aspectRatio: "aspect-9/16",
  imageObjectFit: "cover",
  gridCols: "",
  cardClass: "",
  emptyText: "暂无资源",
  emptySubtext: "",
  emptyIcon: FolderOpenOutlined,
  urlResolver: (url: string) => url,
});

const emit = defineEmits<{
  "resource-click": [resource: Resource];
  "update:selectedIds": [ids: string[]];
}>();

// 存储音频时长
const audioDurations = ref<Record<string, number>>({});

onMounted(() => {
  // 加载所有音频的时长
  loadAudioDurations();
});

watch(
  () => props.resources,
  () => {
    // 当资源列表变化时重新加载音频时长
    loadAudioDurations();
  },
  { deep: true },
);

function loadAudioDurations() {
  props.resources.forEach((resource) => {
    if (resource.type === "audio" && !resource.duration) {
      const audio = new Audio();
      audio.onloadedmetadata = () => {
        audioDurations.value[resource.id] = audio.duration;
      };
      audio.onerror = () => {
        console.warn("Failed to load audio duration for:", resource.url);
      };
      audio.src = props.urlResolver(resource.url);
    }
  });
}

function getAudioDuration(resource: Resource): number | undefined {
  return resource.duration || audioDurations.value[resource.id];
}

function isResourceSelected(resourceId: string): boolean {
  return props.selectedIds.includes(resourceId);
}

function handleResourceClick(resource: Resource) {
  if (props.selectable) {
    const newSelectedIds = [...props.selectedIds];
    const index = newSelectedIds.indexOf(resource.id);
    if (index > -1) {
      newSelectedIds.splice(index, 1);
    } else {
      newSelectedIds.push(resource.id);
    }
    emit("update:selectedIds", newSelectedIds);
  }
  emit("resource-click", resource);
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
