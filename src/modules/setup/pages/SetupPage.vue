<template>
  <div class="flex flex-1 items-center justify-center bg-[#f8f9fa]">
    <div class="text-center">
      <SettingsOutlined class="mx-auto mb-6 size-16 text-slate-300" />
      <h2 class="mb-4 text-2xl font-bold text-slate-900">项目设置</h2>
      <p class="mb-8 text-slate-500">配置您的项目参数和处理选项</p>
      <button
        class="rounded-lg bg-[#1313ec] px-8 py-3 font-bold text-white shadow-lg shadow-blue-500/20 transition-all hover:bg-blue-700"
        @click="emit('startProcessing')"
      >
        开始处理
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { SettingsOutlined } from "@vicons/material";

const emit = defineEmits<{
  startProcessing: [];
}>();
</script>
