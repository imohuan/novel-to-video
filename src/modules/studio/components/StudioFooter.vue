<template>
  <footer
    class="flex h-8 shrink-0 items-center justify-between border-t border-gray-200 bg-white px-6 text-[11px] text-[#616189]"
  >
    <div class="flex gap-4">
      <span>当前进度: 分段 {{ segment.id }} / 共 {{ totalSegments }} 段</span>
      <span>预计视频时长: 04:20</span>
      <span>分辨率: 1080p</span>
    </div>
    <div class="flex items-center gap-2">
      <span class="size-2 animate-pulse rounded-full bg-emerald-500"></span>
      <span class="font-medium">AI 故事引擎已就绪</span>
    </div>
  </footer>
</template>

<script setup lang="ts">
import type { Segment } from "@/types";

defineProps<{
  segment: Segment;
  totalSegments: number;
}>();
</script>
