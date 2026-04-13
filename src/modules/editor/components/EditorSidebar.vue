<template>
  <aside class="flex w-64 shrink-0 flex-col border-r border-gray-200 bg-white">
    <div class="h-[50px] border-b border-gray-200 p-4">
      <h3 class="text-xs font-bold tracking-wider text-slate-500 uppercase">内容分段 (SEGMENTS)</h3>
    </div>
    <div class="custom-scrollbar flex-1 overflow-y-auto">
      <nav class="flex flex-col gap-1 p-2">
        <button
          class="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors"
          :class="selectedSegmentId === 'all' ? 'bg-[#1313ec] text-white' : 'text-slate-600 hover:bg-gray-100'"
          @click="emit('selectSegment', 'all')"
        >
          <ViewAgendaOutlined class="size-5" :class="selectedSegmentId === 'all' ? 'text-white' : 'text-gray-400'" />
          全部分段
        </button>
        <button
          v-for="seg in segments"
          :key="seg.id"
          class="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors"
          :class="selectedSegmentId === seg.id ? 'bg-[#1313ec] text-white' : 'text-slate-600 hover:bg-gray-100'"
          @click="emit('selectSegment', seg.id)"
        >
          <SegmentOutlined class="size-5" :class="selectedSegmentId === seg.id ? 'text-white' : 'text-gray-400'" />
          分段 {{ seg.id }}
        </button>
      </nav>
    </div>
  </aside>
</template>

<script setup lang="ts">
import type { Segment } from "@/types";
import { ViewAgendaOutlined, SegmentOutlined } from "@vicons/material";

defineProps<{
  segments: Segment[];
  selectedSegmentId: string;
}>();

const emit = defineEmits<{
  selectSegment: [id: string];
}>();
</script>
