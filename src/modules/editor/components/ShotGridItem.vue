<template>
  <div
    class="group flex flex-col overflow-hidden rounded-xl border border-[#f0f0f4] bg-white shadow-sm transition-all hover:shadow-md"
  >
    <MediaPreview class="aspect-video">
      <div class="relative h-full w-full overflow-hidden bg-gray-100">
        <div v-if="!shot.imageUrl" class="absolute inset-0 flex items-center justify-center text-gray-400">
          <ImageOutlined class="size-10" />
        </div>
        <img
          v-else
          :src="shot.imageUrl"
          :alt="`镜头 ${shot.shotNumber}`"
          class="h-full w-full object-cover opacity-80 transition-opacity group-hover:opacity-100"
        />
        <div
          class="absolute top-3 left-3 rounded bg-black/60 px-2 py-1 text-[10px] font-bold tracking-wider text-white uppercase backdrop-blur-md"
        >
          {{ index + 1 }}
        </div>
        <button
          class="absolute right-3 bottom-3 flex size-8 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur-md transition-transform hover:scale-110"
          title="重新生成"
          @click.stop
        >
          <RefreshOutlined class="size-[18px] text-[#1313ec]" />
        </button>
      </div>
    </MediaPreview>
    <div class="flex flex-1 flex-col gap-2 p-4">
      <div class="flex items-center gap-2">
        <VideocamOutlined class="size-4 text-[#1313ec]" />
        <p class="truncate text-[11px] font-bold text-[#111118] uppercase">{{ shot.type }}</p>
      </div>
      <p class="line-clamp-3 text-xs leading-relaxed text-[#616189] italic">"{{ shot.description }}"</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Shot } from "@/types";
import MediaPreview from "@/components/MediaPreview.vue";
import { ImageOutlined, RefreshOutlined, VideocamOutlined } from "@vicons/material";

defineProps<{
  shot: Shot;
  index: number;
  partId: string;
}>();
</script>
