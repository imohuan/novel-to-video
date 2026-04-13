<template>
  <div class="mb-6 rounded-xl border border-blue-200 bg-blue-50 p-6">
    <div class="mb-3 flex items-center justify-between">
      <div class="flex items-center gap-3">
        <div class="size-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
        <div>
          <p class="font-bold text-slate-900">正在上传 {{ fileCount }} 个文件...</p>
          <p class="text-sm text-slate-500">{{ progress }}%</p>
        </div>
      </div>
    </div>
    <div class="h-2 overflow-hidden rounded-full bg-blue-200">
      <div class="h-full bg-blue-500 transition-all duration-300" :style="{ width: `${progress}%` }"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  fileCount: number;
  progress: number;
}>();
</script>
