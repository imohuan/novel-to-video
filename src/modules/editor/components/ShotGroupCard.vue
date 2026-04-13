<template>
  <div class="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all hover:shadow-md">
    <div class="flex gap-6 p-6">
      <!-- 左侧：图片区域 -->
      <div class="shrink-0">
        <!-- 单图模式 -->
        <MediaPreview v-if="shots.length === 1" class="h-70 w-70">
          <div class="relative size-full overflow-hidden rounded-lg bg-gray-100">
            <img
              v-if="shots[0]?.imageUrl"
              :src="shots[0]?.imageUrl"
              :alt="shots[0]?.description"
              class="size-full object-cover"
            />
            <div v-else class="flex size-full items-center justify-center bg-linear-to-br from-gray-50 to-gray-100">
              <AutoAwesomeMotionOutlined class="size-16 text-gray-300" />
            </div>
          </div>
        </MediaPreview>

        <!-- 多图模式 -->
        <div v-else>
          <div
            class="grid gap-1 rounded-lg bg-gray-200 p-1"
            :class="gridMode === GridMode.GRID_2X2 ? 'grid-cols-2' : 'grid-cols-3'"
            :style="gridMode === GridMode.GRID_2X2 ? 'width: 280px; height: 280px' : 'width: 300px; height: 300px'"
          >
            <MediaPreview
              v-for="(shot, idx) in shots"
              :key="shot.id"
              class="group relative overflow-hidden rounded bg-gray-100 transition-all"
              :class="selectedShotIndex === idx ? 'ring-3 ring-[#1313ec]' : ''"
            >
              <button class="relative size-full" @click.stop="selectedShotIndex = idx">
                <img v-if="shot.imageUrl" :src="shot.imageUrl" :alt="shot.description" class="size-full object-cover" />
                <div v-else class="flex size-full items-center justify-center bg-linear-to-br from-gray-50 to-gray-100">
                  <AutoAwesomeMotionOutlined class="size-6 text-gray-300" />
                </div>
                <!-- 选中状态：右上角图标背景变色 -->
                <div
                  class="absolute top-1 right-1 rounded px-1.5 py-0.5 text-[10px] font-bold text-white transition-colors"
                  :class="selectedShotIndex === idx ? 'bg-[#1313ec]' : 'bg-black/60'"
                >
                  {{ shot.shotNumber }}
                </div>
              </button>
            </MediaPreview>
            <!-- 填充空白格子 -->
            <div
              v-for="emptyIdx in (gridMode === GridMode.GRID_2X2 ? 4 : 9) - shots.length"
              :key="`empty-${emptyIdx}`"
              class="rounded bg-gray-50"
            ></div>
          </div>
          <div class="mt-3 text-center">
            <p class="text-sm font-semibold text-slate-700">组 {{ groupIndex + 1 }}</p>
            <p class="text-xs text-slate-400">{{ shots.length }} 个镜头</p>
          </div>
        </div>
      </div>

      <!-- 右侧：内容区域 -->
      <div class="flex-1">
        <div class="flex flex-col gap-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-4">
              <span class="rounded bg-[#1313ec] px-3 py-1 text-xs font-bold text-white"
                >镜头 {{ selectedShot.shotNumber }}</span
              >
              <span class="text-sm font-bold tracking-wide text-[#616189] uppercase">{{ selectedShot.type }}</span>
            </div>
            <div class="flex gap-2">
              <button
                class="rounded-full p-2 text-[#616189] transition-colors hover:bg-[#1313ec]/5 hover:text-[#1313ec]"
                title="重新生成"
              >
                <RefreshOutlined class="size-5" />
              </button>
              <button
                class="rounded-full p-2 text-[#616189] transition-colors hover:bg-red-50 hover:text-red-500"
                title="删除"
                @click="handleDelete"
              >
                <DeleteOutlined class="size-5" />
              </button>
            </div>
          </div>

          <div
            :ref="(el) => (descriptionRefs[selectedShotIndex] = el as HTMLDivElement)"
            contenteditable
            class="-mx-2 -my-1 cursor-text rounded px-2 py-1 text-lg leading-relaxed font-bold text-[#111118] outline-none focus:ring-2 focus:ring-[#1313ec]/20"
            @blur="handleBlur('description', $event)"
          >
            {{ selectedShot.description }}
          </div>

          <div class="mt-2 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div class="rounded-lg border border-gray-100 bg-gray-50 p-4">
              <div class="mb-2 flex items-center justify-between">
                <div class="flex items-center gap-2 text-[11px] font-bold tracking-wider text-[#1313ec] uppercase">
                  <ImageOutlined class="size-4" /> 图像提示词
                </div>
                <button
                  class="rounded p-1 text-[#1313ec] transition-colors hover:bg-[#1313ec]/5 disabled:opacity-50"
                  :disabled="isRefreshing === 'visualPrompts'"
                  title="重新生成"
                  @click="handleRefresh('visualPrompts')"
                >
                  <RefreshOutlined class="size-4" :class="{ 'animate-spin': isRefreshing === 'visualPrompts' }" />
                </button>
              </div>
              <div
                :ref="(el) => (visualPromptsRefs[selectedShotIndex] = el as HTMLDivElement)"
                contenteditable
                class="-mx-2 -my-1 cursor-text rounded px-2 py-1 text-sm leading-relaxed font-bold wrap-break-word text-[#444] outline-none focus:ring-2 focus:ring-[#1313ec]/20"
                @blur="handleBlur('visualPrompts', $event)"
              >
                {{ selectedShot.visualPrompts }}
              </div>
              <div v-if="selectedShot.videoPrompt" class="mt-4 border-t border-gray-200 pt-4">
                <div class="mb-2 flex items-center justify-between">
                  <div class="flex items-center gap-2 text-[11px] font-bold tracking-wider text-blue-500 uppercase">
                    <MovieOutlined class="size-4" /> 视频提示词
                  </div>
                  <button
                    class="rounded p-1 text-blue-500 transition-colors hover:bg-blue-500/5 disabled:opacity-50"
                    :disabled="isRefreshing === 'videoPrompt'"
                    title="重新生成"
                    @click="handleRefresh('videoPrompt')"
                  >
                    <RefreshOutlined class="size-4" :class="{ 'animate-spin': isRefreshing === 'videoPrompt' }" />
                  </button>
                </div>
                <div
                  :ref="(el) => (videoPromptRefs[selectedShotIndex] = el as HTMLDivElement)"
                  contenteditable
                  class="-mx-2 -my-1 cursor-text rounded px-2 py-1 text-sm leading-relaxed font-bold wrap-break-word text-[#444] outline-none focus:ring-2 focus:ring-blue-500/20"
                  @blur="handleBlur('videoPrompt', $event)"
                >
                  {{ selectedShot.videoPrompt }}
                </div>
              </div>
            </div>
            <div class="rounded-lg border border-gray-100 bg-gray-50 p-4">
              <div class="mb-2 flex items-center justify-between">
                <div class="flex items-center gap-2 text-[11px] font-bold tracking-wider text-[#1313ec] uppercase">
                  <RecordVoiceOverOutlined class="size-4" /> 旁白与音频
                </div>
                <button
                  class="rounded p-1 text-[#1313ec] transition-colors hover:bg-[#1313ec]/5 disabled:opacity-50"
                  :disabled="isRefreshing === 'audio'"
                  title="重新生成"
                  @click="handleRefresh('audio')"
                >
                  <RefreshOutlined class="size-4" :class="{ 'animate-spin': isRefreshing === 'audio' }" />
                </button>
              </div>
              <div
                :ref="(el) => (audioRefs[selectedShotIndex] = el as HTMLDivElement)"
                contenteditable
                class="-mx-2 -my-1 cursor-text rounded px-2 py-1 text-sm leading-relaxed font-bold text-[#444] outline-none focus:ring-2 focus:ring-[#1313ec]/20"
                @blur="handleBlur('audio', $event)"
              >
                {{ selectedShot.audio }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import type { Shot } from "@/types";
import { GridMode } from "@/types";
import { api } from "@/services/api/";
import MediaPreview from "@/components/MediaPreview.vue";
import { useDialog } from "@/composables/useDialog";
import { useToast } from "@/composables/useToast";
import {
  RefreshOutlined,
  DeleteOutlined,
  ImageOutlined,
  MovieOutlined,
  RecordVoiceOverOutlined,
  AutoAwesomeMotionOutlined,
} from "@vicons/material";

const { confirm } = useDialog();
const { success, error } = useToast();

const props = defineProps<{
  shots: Shot[];
  projectId: string;
  segmentId: string;
  gridMode: GridMode;
  groupIndex: number;
}>();

const selectedShotIndex = ref(0);
const descriptionRefs = ref<HTMLDivElement[]>([]);
const visualPromptsRefs = ref<HTMLDivElement[]>([]);
const videoPromptRefs = ref<HTMLDivElement[]>([]);
const audioRefs = ref<HTMLDivElement[]>([]);
const isRefreshing = ref<string | null>(null);

const selectedShot = computed(() => {
  const shot = props.shots[selectedShotIndex.value];
  return shot || ({} as Shot);
});

async function handleBlur(field: string, event: Event) {
  const target = event.target as HTMLDivElement;
  const newValue = target.textContent || "";

  if (!props.projectId || !props.segmentId) {
    console.warn("Project or segment ID not provided");
    return;
  }

  try {
    const updates: any = {};
    updates[field] = newValue;

    const response = await api.storyboard.update(
      props.projectId,
      props.segmentId,
      selectedShot.value.shotNumber,
      updates,
    );

    if (response && response.changed === false) {
      console.log(`No changes for ${field} in shot ${selectedShot.value.shotNumber}`);
    } else {
      console.log(`Updated ${field} for shot ${selectedShot.value.shotNumber}`);
    }
  } catch (err) {
    console.error(`Failed to update ${field}:`, err);
    error(`更新失败: ${err}`);
  }
}

async function handleRefresh(field: string) {
  if (!props.projectId || !props.segmentId) {
    console.warn("Project or segment ID not provided");
    return;
  }

  isRefreshing.value = field;
  try {
    const result = await api.storyboard.regenerateField(
      props.projectId,
      props.segmentId,
      selectedShot.value.shotNumber,
      field,
    );

    const idx = selectedShotIndex.value;
    if (field === "description" && result.description && descriptionRefs.value[idx]) {
      descriptionRefs.value[idx].textContent = result.description;
    } else if (field === "visualPrompts" && result.visualPrompts && visualPromptsRefs.value[idx]) {
      visualPromptsRefs.value[idx].textContent = result.visualPrompts;
    } else if (field === "videoPrompt" && result.videoPrompt && videoPromptRefs.value[idx]) {
      videoPromptRefs.value[idx].textContent = result.videoPrompt;
    } else if (field === "audio" && result.audio && audioRefs.value[idx]) {
      audioRefs.value[idx].textContent = result.audio;
    }

    console.log(`Regenerated ${field} for shot ${selectedShot.value.shotNumber}`);
  } catch (err) {
    console.error(`Failed to regenerate ${field}:`, err);
    error(`重新生成失败: ${err}`);
  } finally {
    isRefreshing.value = null;
  }
}

async function handleDelete() {
  const confirmed = await confirm("确定要删除这个镜头吗？");
  if (!confirmed) return;

  try {
    await api.storyboard.del(props.projectId, props.segmentId, selectedShot.value.shotNumber);
    success("镜头已删除");
  } catch (err) {
    console.error("Failed to delete shot:", err);
    error("删除失败，请重试");
  }
}
</script>
