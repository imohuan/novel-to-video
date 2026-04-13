<template>
  <div class="flex items-center space-x-1">
    <!-- 引用按钮 -->
    <div class="p-1">
      <button
        @click="$emit('referenceOutput', task)"
        class="flex h-8 items-center justify-center rounded-md bg-[#e8eaed] px-4 font-medium text-slate-700 transition-all duration-200 hover:bg-[#dee0e3] active:scale-95"
      >
        <svg class="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
          />
        </svg>
        <span class="text-[14px] leading-none">重新编辑</span>
      </button>
    </div>

    <!-- 重新生成按钮 -->
    <div class="p-1">
      <button
        @click="$emit('regenerate', task)"
        class="flex h-8 items-center justify-center rounded-md bg-[#e8eaed] px-4 font-medium text-slate-700 transition-all duration-200 hover:bg-[#dee0e3] active:scale-95"
      >
        <svg
          class="mr-2 h-4 w-4"
          viewBox="0 0 24 24"
          preserveAspectRatio="xMidYMid meet"
          fill="none"
          role="presentation"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g>
            <path
              data-follow-fill="currentColor"
              d="M3.764 8.02a2.5 2.5 0 0 1 2.5-2.5H17.03a2.5 2.5 0 0 1 2.5 2.5V9.8a3.25 3.25 0 0 1 2-.082V8.019a4.5 4.5 0 0 0-4.5-4.5H6.264a4.5 4.5 0 0 0-4.5 4.5v7.932a4.5 4.5 0 0 0 4.5 4.5h5.837a2.436 2.436 0 0 1-.05-.57v-1.43H6.263a2.5 2.5 0 0 1-2.5-2.5V8.019Zm17.67 3.964a1 1 0 0 0-1.41-.004l-5.773 5.707a.25.25 0 0 0-.074.178v2.366c0 .138.112.25.25.25h2.347a.25.25 0 0 0 .178-.075l5.71-5.791a1 1 0 0 0-.006-1.41l-1.221-1.22Z"
              clip-rule="evenodd"
              fill-rule="evenodd"
              fill="currentColor"
            ></path>
          </g>
        </svg>
        <span class="text-[14px] leading-none">重新生成</span>
      </button>
    </div>

    <!-- 更多操作按钮 -->
    <div class="relative p-1">
      <button
        @click.stop="emit('toggleMenu', task.id)"
        class="flex h-8 w-10 items-center justify-center rounded-md bg-[#e8eaed] font-medium text-slate-700 transition-all duration-200 hover:bg-[#dee0e3] active:scale-95"
      >
        <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z"
          />
        </svg>
      </button>

      <!-- 下拉菜单 -->
      <div v-if="openMenuTaskId === task.id" @click.stop class="absolute -top-1/2 left-full z-50 translate-y-1/2">
        <div class="group rounded-[14px] p-1 shadow-2xl transition-all duration-300 hover:bg-white">
          <button
            @click="emit('delete', task.id)"
            class="flex h-8 items-center rounded-md px-4 font-medium whitespace-nowrap text-slate-700 transition-all duration-200 group-hover:bg-[#f1f3f5] group-hover:text-red-500 active:scale-95"
          >
            <svg class="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
            <span class="text-[14px] leading-none">删除该批次结果</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ImageTask } from "./types";

defineProps<{
  task: ImageTask;
  openMenuTaskId: string | null;
}>();

const emit = defineEmits<{
  regenerate: [task: ImageTask];
  referenceOutput: [task: ImageTask];
  delete: [taskId: string];
  toggleMenu: [taskId: string];
}>();
</script>
