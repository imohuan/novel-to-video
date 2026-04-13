<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="visible"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        @click.self="handleClose"
      >
        <div class="flex h-[90vh] w-full max-w-6xl flex-col rounded-2xl bg-white shadow-2xl dark:bg-slate-900">
          <!-- Header -->
          <div class="flex items-center justify-between border-b border-slate-200 p-6 dark:border-slate-800">
            <div class="flex items-center">
              <component :is="modalIcon" class="mr-3 size-7 text-[#1313ec]" />
              <h2 class="text-2xl font-bold text-slate-900 dark:text-white">{{ modalTitle }}</h2>
            </div>
            <button
              class="flex size-10 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
              @click="handleClose"
            >
              <CloseOutlined class="size-6" />
            </button>
          </div>

          <!-- Search and Controls -->
          <div class="border-b border-slate-200 p-6 dark:border-slate-800">
            <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <!-- Search -->
              <div class="relative flex-1">
                <SearchOutlined class="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-slate-400" />
                <input
                  v-model="searchQuery"
                  type="text"
                  :placeholder="searchPlaceholder"
                  class="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-11 text-slate-900 transition-all outline-none focus:border-[#1313ec] focus:ring-2 focus:ring-[#1313ec]/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  @input="handleSearch"
                />
              </div>

              <!-- View Toggle and Page Size -->
              <div class="flex items-center justify-between gap-2">
                <!-- Page Size -->
                <ConfigDropdown
                  :items="pageSizeOptions"
                  :current-value="pageSize.toString()"
                  title="每页显示"
                  :icon="FormatListNumberedOutlined"
                  @select="handlePageSizeSelect"
                />

                <!-- View Toggle Tabs -->
                <div class="flex h-10 space-x-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                  <button
                    :class="[
                      'flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap transition-all',
                      viewMode === 'grid'
                        ? 'bg-white text-[#1313ec] shadow-sm dark:bg-slate-900'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white',
                    ]"
                    @click="viewMode = 'grid'"
                  >
                    <GridViewOutlined class="size-4" />
                    网格
                  </button>
                  <button
                    :class="[
                      'flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap transition-all',
                      viewMode === 'list'
                        ? 'bg-white text-[#1313ec] shadow-sm dark:bg-slate-900'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white',
                    ]"
                    @click="viewMode = 'list'"
                  >
                    <ViewListOutlined class="size-4" />
                    列表
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Content -->
          <div class="custom-scrollbar flex-1 overflow-y-auto p-6">
            <!-- Loading -->
            <div v-if="loading" class="flex items-center justify-center py-20">
              <div class="text-center">
                <div
                  class="mx-auto mb-4 size-12 animate-spin rounded-full border-4 border-[#1313ec] border-t-transparent"
                ></div>
                <p class="font-medium text-slate-500">加载中...</p>
              </div>
            </div>

            <!-- Resource Grid -->
            <ResourceGrid
              v-else
              :resources="assets as any"
              :view-mode="viewMode"
              :selectable="true"
              v-model:selected-ids="selectedAssets"
              :empty-text="emptyStateText"
              :empty-subtext="searchQuery ? '尝试其他搜索关键词' : '上传素材后将显示在这里'"
              :empty-icon="MusicNoteOutlined"
              :aspect-ratio="assetType === 'audio' ? 'aspect-[16/5]' : 'aspect-9/16'"
              :grid-cols="assetType === 'audio' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : ''"
            >
              <!-- 音频播放按钮 -->
              <template #bottom-actions="{ resource }">
                <button
                  v-if="resource.type === 'audio'"
                  class="absolute top-1/2 left-1/2 z-20 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#1313ec] text-white opacity-0 shadow-xl transition-all group-hover/card:opacity-100 hover:scale-110 hover:bg-[#0f0fbd]"
                  @click.stop="playAudio(resource as any)"
                >
                  <PlayArrowOutlined v-if="playingAssetId !== resource.id" class="size-8" />
                  <PauseOutlined v-else class="size-8" />
                </button>
              </template>

              <!-- 列表视图操作按钮 -->
              <template #list-actions="{ resource }">
                <button
                  v-if="resource.type === 'audio'"
                  class="ml-4 flex shrink-0 items-center rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-[#1313ec] hover:text-white dark:bg-slate-800 dark:text-slate-300"
                  @click.stop="playAudio(resource as any)"
                >
                  <PlayArrowOutlined v-if="playingAssetId !== resource.id" class="mr-1 size-5" />
                  <PauseOutlined v-else class="mr-1 size-5" />
                  {{ playingAssetId === resource.id ? "暂停" : "播放" }}
                </button>
              </template>
            </ResourceGrid>
          </div>

          <!-- Footer with Pagination -->
          <div class="border-t border-slate-200 p-6 dark:border-slate-800">
            <div class="flex flex-col items-center justify-between gap-6 lg:flex-row">
              <!-- Selection Info -->
              <div class="flex h-10 items-center text-sm text-slate-600 dark:text-slate-400">
                已选择 <span class="font-semibold text-[#1313ec]">{{ selectedAssets.length }}</span> 个{{
                  selectionText
                }}
                <span class="mx-2">•</span>
                共 <span class="font-semibold">{{ totalAssets }}</span> 个{{ selectionText }}
              </div>

              <!-- Pagination -->
              <div class="flex h-10 items-center gap-2">
                <button
                  :disabled="currentPage === 1"
                  class="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
                  @click="goToPage(currentPage - 1)"
                >
                  <ChevronLeftOutlined class="size-5" />
                </button>

                <div class="flex items-center gap-1">
                  <button
                    v-for="page in visiblePages"
                    :key="page"
                    :class="[
                      'flex h-10 w-10 items-center justify-center rounded-lg border text-sm font-medium transition-colors',
                      page === currentPage
                        ? 'border-[#1313ec] bg-[#1313ec] text-white'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800',
                    ]"
                    @click="goToPage(page)"
                  >
                    {{ page }}
                  </button>
                </div>

                <button
                  :disabled="currentPage === totalPages"
                  class="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
                  @click="goToPage(currentPage + 1)"
                >
                  <ChevronRightOutlined class="size-5" />
                </button>
              </div>

              <!-- Action Buttons -->
              <div class="flex h-10 gap-3">
                <button
                  class="flex items-center rounded-lg border border-slate-300 px-6 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  @click="handleClose"
                >
                  取消
                </button>
                <button
                  :disabled="selectedAssets.length === 0"
                  class="flex items-center rounded-lg bg-[#1313ec] px-6 text-sm font-medium text-white transition-colors hover:bg-[#0f0fbd] disabled:cursor-not-allowed disabled:opacity-50"
                  @click="handleConfirm"
                >
                  确认选择 ({{ selectedAssets.length }})
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from "vue";
import type { Asset } from "@/types";
import { assetService } from "@/services/api/";
import ConfigDropdown from "@/components/ConfigDropdown.vue";
import ResourceGrid from "@/components/ResourceGrid.vue";
import {
  GraphicEqOutlined,
  CloseOutlined,
  SearchOutlined,
  GridViewOutlined,
  ViewListOutlined,
  PlayArrowOutlined,
  PauseOutlined,
  MusicNoteOutlined,
  ChevronLeftOutlined,
  ChevronRightOutlined,
  FormatListNumberedOutlined,
  FolderOpenOutlined,
} from "@vicons/material";

interface Props {
  visible: boolean;
  selectedIds?: string[];
  assetType?: "audio" | "image" | "video" | "image,video";
  title?: string;
}

interface Emits {
  (e: "update:visible", value: boolean): void;
  (e: "confirm", selectedIds: string[]): void;
}

const props = withDefaults(defineProps<Props>(), {
  selectedIds: () => [],
  assetType: "audio",
  title: "",
});

const emit = defineEmits<Emits>();

// Page size options
const pageSizeOptions = [
  { id: "12", label: "12 / 页", name: "12 / 页" },
  { id: "24", label: "24 / 页", name: "24 / 页" },
  { id: "48", label: "48 / 页", name: "48 / 页" },
  { id: "96", label: "96 / 页", name: "96 / 页" },
];

// State
const loading = ref(false);
const searchQuery = ref("");
const viewMode = ref<"grid" | "list">("grid");
const pageSize = ref(12);
const currentPage = ref(1);
const totalPages = ref(1);
const totalAssets = ref(0);
const assets = ref<Asset[]>([]);
const selectedAssets = ref<string[]>([...props.selectedIds]);
const playingAssetId = ref<string | null>(null);
const currentAudio = ref<HTMLAudioElement | null>(null);

// Computed
const modalTitle = computed(() => {
  if (props.title) return props.title;

  switch (props.assetType) {
    case "audio":
      return "音频素材库";
    case "image":
      return "图片素材库";
    case "video":
      return "视频素材库";
    default:
      return "素材库";
  }
});

const modalIcon = computed(() => {
  switch (props.assetType) {
    case "audio":
      return GraphicEqOutlined;
    case "image":
    case "video":
      return FolderOpenOutlined;
    default:
      return GraphicEqOutlined;
  }
});

const searchPlaceholder = computed(() => {
  switch (props.assetType) {
    case "audio":
      return "搜索音频名称...";
    case "image":
      return "搜索图片名称...";
    case "video":
      return "搜索视频名称...";
    default:
      return "搜索素材名称...";
  }
});

const emptyStateText = computed(() => {
  switch (props.assetType) {
    case "audio":
      return "暂无音频素材";
    case "image":
      return "暂无图片素材";
    case "video":
      return "暂无视频素材";
    default:
      return "暂无素材";
  }
});

const selectionText = computed(() => {
  switch (props.assetType) {
    case "audio":
      return "音频";
    case "image":
      return "图片";
    case "video":
      return "视频";
    default:
      return "素材";
  }
});

const visiblePages = computed(() => {
  const pages: number[] = [];
  const maxVisible = 5;
  let start = Math.max(1, currentPage.value - Math.floor(maxVisible / 2));
  let end = Math.min(totalPages.value, start + maxVisible - 1);

  if (end - start < maxVisible - 1) {
    start = Math.max(1, end - maxVisible + 1);
  }

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  return pages;
});

// Watch
watch(
  () => props.visible,
  async (newVal) => {
    if (newVal) {
      selectedAssets.value = [...props.selectedIds];
      searchQuery.value = "";
      currentPage.value = 1;
      await loadAssets();
    }
  },
);

// Methods
async function loadAssets() {
  loading.value = true;
  try {
    const params: any = {
      tags: searchQuery.value || undefined,
      page: currentPage.value,
      limit: pageSize.value,
    };

    // 根据 assetType 设置类型过滤
    if (props.assetType !== "all") {
      params.type = props.assetType;
    }

    const response = await assetService.list(params);

    assets.value = response.assets;
    totalAssets.value = response.total;
    totalPages.value = response.totalPages;
  } catch (err) {
    console.error("Failed to load assets:", err);
    assets.value = [];
    totalAssets.value = 0;
    totalPages.value = 1;
  } finally {
    loading.value = false;
  }
}

function handleClose() {
  emit("update:visible", false);
}

async function handleSearch() {
  currentPage.value = 1;
  await loadAssets();
}

async function handlePageSizeChange() {
  currentPage.value = 1;
  await loadAssets();
}

function handlePageSizeSelect(item: { id: string }) {
  pageSize.value = parseInt(item.id);
  handlePageSizeChange();
}

async function goToPage(page: number) {
  if (page < 1 || page > totalPages.value) return;
  currentPage.value = page;
  await loadAssets();
}

function playAudio(asset: Asset) {
  // 如果正在播放同一个音频，则暂停
  if (playingAssetId.value === asset.id && currentAudio.value) {
    currentAudio.value.pause();
    playingAssetId.value = null;
    currentAudio.value = null;
    return;
  }

  // 停止之前的音频
  if (currentAudio.value) {
    currentAudio.value.pause();
  }

  // 播放新音频
  const audioElement = new Audio(asset.url);
  audioElement.play();
  playingAssetId.value = asset.id;
  currentAudio.value = audioElement;

  // 监听播放结束
  audioElement.onended = () => {
    playingAssetId.value = null;
    currentAudio.value = null;
  };
}

function handleConfirm() {
  emit("confirm", selectedAssets.value);
  handleClose();
}

// Cleanup
onUnmounted(() => {
  if (currentAudio.value) {
    currentAudio.value.pause();
    currentAudio.value = null;
  }
});
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 10px;
}

.dark .custom-scrollbar::-webkit-scrollbar-thumb {
  background: #334155;
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .modal-content,
.modal-leave-active .modal-content {
  transition: transform 0.3s ease;
}

.modal-enter-from .modal-content,
.modal-leave-to .modal-content {
  transform: scale(0.95);
}
</style>
