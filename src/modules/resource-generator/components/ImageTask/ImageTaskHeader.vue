<template>
  <div class="flex items-end gap-4">
    <!-- 参考图片堆叠效果 -->
    <div
      v-if="task.referenceImagePaths.length > 0"
      class="relative h-12 shrink-0"
      :style="{ width: getStackedImagesWidth(task.referenceImagePaths.length) }"
    >
      <div class="absolute top-1 left-0 flex">
        <div
          v-for="(img, index) in task.referenceImagePaths.slice(0, 3)"
          :key="img"
          class="relative h-12 w-9 shrink-0 rounded border border-slate-200 bg-white shadow-sm transition-transform hover:z-10 hover:scale-105"
          :style="{
            marginLeft: index > 0 ? '-12px' : '0',
            transform: `rotate(${getRotation(index)}deg)`,
            zIndex: task.referenceImagePaths.length - index,
          }"
        >
          <MediaPreview :src="resolveStaticUrl(img)" alt="参考图片" class="h-full w-full object-cover" />
          <div
            v-if="index === 0"
            @click="$emit('referenceInput', task)"
            class="absolute bottom-0 -left-2 flex h-5 w-5 items-center justify-center rounded-full bg-white shadow-sm"
          >
            <svg class="h-3 w-3 text-slate-500 opacity-35" fill="currentColor" viewBox="0 0 24 24">
              <path
                d="M7.06 10.154c-.2 0-.392.03-.583.059.062-.209.126-.42.228-.61.102-.277.262-.517.42-.758.134-.261.368-.438.54-.661.18-.217.426-.362.621-.542.191-.189.442-.283.64-.416.209-.12.39-.251.584-.314l.484-.199a.535.535 0 0 0 .313-.624l-.19-.757a.556.556 0 0 0-.669-.406l-.618.154c-.243.045-.503.168-.792.28-.285.127-.615.213-.922.418-.309.196-.665.359-.979.62-.304.271-.671.505-.942.849-.296.321-.589.659-.816 1.043-.263.366-.441.768-.63 1.165-.17.398-.308.804-.42 1.199a10.833 10.833 0 0 0-.344 2.187c-.03.644-.013 1.18.025 1.568.013.182.038.36.056.483l.023.15.023-.005a4.038 4.038 0 1 0 3.948-4.883Zm9.871 0c-.2 0-.392.03-.583.059.062-.209.125-.42.228-.61.102-.277.262-.517.42-.758.133-.261.367-.438.54-.661.18-.217.426-.362.62-.542.192-.189.442-.283.641-.416.209-.12.39-.251.584-.314l.483-.199a.535.535 0 0 0 .314-.624l-.19-.757a.556.556 0 0 0-.67-.406l-.617.154c-.244.045-.503.168-.792.28-.284.128-.615.213-.922.419-.31.195-.665.359-.98.62-.304.27-.67.505-.942.848-.296.321-.588.659-.815 1.043-.263.366-.442.768-.63 1.165-.17.398-.308.804-.42 1.199a10.832 10.832 0 0 0-.345 2.187c-.03.644-.012 1.18.025 1.568.014.182.039.36.057.483l.022.15.024-.005a4.038 4.038 0 1 0 3.948-4.883Z"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>

    <!-- 提示词和元数据 -->
    <div class="flex-1">
      <div class="relative">
        <div class="line-clamp-1 text-sm transition-all">
          <span
            @mouseenter="hover = true"
            class="break-all text-slate-800 select-text"
            :class="{ 'opacity-0': hover }"
            >{{ displayPrompt }}</span
          >
        </div>

        <div
          v-show="hover"
          class="absolute top-0 left-0 z-999 -m-[9px] h-fit rounded-md border border-gray-400 bg-white p-2 text-sm transition-all"
          @mouseleave="hover = false"
        >
          <span class="break-all text-slate-800 select-text">{{ displayPrompt }}</span>
          <button
            @click="$emit('usePrompt', displayPrompt)"
            class="ml-2 inline-flex h-[12px] items-center"
            title="使用这个提示词"
          >
            <div
              class="mt-1 flex items-center gap-1 rounded bg-slate-100 px-2 py-1 text-xs whitespace-nowrap text-slate-600 transition-colors hover:bg-slate-200 hover:text-slate-800"
            >
              <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
              使用提示词
            </div>
          </button>
        </div>
      </div>
      <div class="mt-1 flex flex-wrap items-center gap-2 font-mono text-xs text-slate-500">
        <span class="rounded">
          {{ getModelName(task.data?.model || "") }}
        </span>
        <span v-if="aspectRatio" class="inline-block h-2.5 w-px bg-slate-300"></span>
        <span>{{ aspectRatio }}</span>
        <span v-if="resolutionLabel" class="inline-block h-2.5 w-px bg-slate-300"></span>
        <span>{{ resolutionLabel }}</span>
        <template v-if="true">
          <span class="inline-block h-2.5 w-px bg-slate-300 font-serif"></span>
          <span class="underline">{{ formatElapsedTime(elapsedTime) }}</span>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { resolveStaticUrl } from "@/config";
import MediaPreview from "@/components/MediaPreview.vue";
import { useImageTask } from "./useImageTask";
import type { ImageTask } from "./types";

const props = defineProps<{
  task: ImageTask;
  elapsedTime: number;
  aspectRatio: string;
  resolutionLabel: string;
}>();

defineEmits<{
  usePrompt: [prompt: string];
  referenceInput: [task: ImageTask];
}>();

const { getPrompt, getModelName, getRotation, getStackedImagesWidth, formatElapsedTime } = useImageTask();

const hover = ref(false);
const displayPrompt = computed(() => getPrompt(props.task.data?.prompt || ""));
</script>
