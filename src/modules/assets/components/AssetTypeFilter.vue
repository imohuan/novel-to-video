<template>
  <div class="mb-6 flex items-center gap-3">
    <button
      v-for="type in assetTypes"
      :key="type.value"
      class="rounded-lg px-4 py-2 text-sm font-semibold transition-all"
      :class="
        modelValue === type.value ? 'bg-[#1313ec] text-white shadow-md' : 'bg-white text-slate-600 hover:bg-slate-50'
      "
      @click="emit('update:modelValue', type.value)"
    >
      <component :is="type.icon" class="mr-2 inline size-4" />
      {{ type.label }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { AssetType } from "@/types";
import {
  AppsOutlined,
  ImageOutlined,
  VideoLibraryOutlined,
  AudioFileOutlined,
  ViewInArOutlined,
} from "@vicons/material";

defineProps<{
  modelValue: string;
}>();

const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();

const assetTypes = [
  { value: "all", label: "全部", icon: AppsOutlined },
  { value: AssetType.IMAGE, label: "图片", icon: ImageOutlined },
  { value: AssetType.VIDEO, label: "视频", icon: VideoLibraryOutlined },
  { value: AssetType.AUDIO, label: "音频", icon: AudioFileOutlined },
  { value: AssetType.MODEL, label: "3D模型", icon: ViewInArOutlined },
];
</script>
