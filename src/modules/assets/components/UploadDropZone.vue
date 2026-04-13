<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-blue-600/10 backdrop-blur-sm">
    <div class="rounded-2xl border-4 border-dashed border-blue-500 bg-white/90 p-12 text-center shadow-2xl">
      <AddOutlined class="mx-auto mb-4 size-20 text-blue-500" />
      <p class="text-2xl font-bold text-slate-900">释放以上传文件</p>
      <p class="mt-2 text-slate-500">支持图片、视频、音频等多种格式</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { AddOutlined } from "@vicons/material";
</script>
