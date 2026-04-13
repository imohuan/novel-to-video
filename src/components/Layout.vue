<template>
  <div class="custom-scrollbar flex-1 overflow-y-auto bg-[#f8f9fa] p-10" v-bind="$attrs">
    <div class="mx-auto" :class="CONTENT_MAX_WIDTH">
      <!-- 页面头部 -->
      <div class="mb-10 flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-slate-900">{{ title }}</h1>
          <p class="mt-2 text-slate-500">{{ description }}</p>
        </div>
        <div class="flex items-center gap-3">
          <slot name="header-actions">
            <button
              v-if="actionText"
              class="flex h-11 items-center gap-2 rounded-lg bg-[#1313ec] px-6 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition-all hover:bg-blue-700"
              @click="$emit('action')"
            >
              <AddOutlined class="size-5" />
              {{ actionText }}
            </button>
          </slot>
        </div>
      </div>

      <!-- 过滤器/工具栏 -->
      <slot name="toolbar" />

      <!-- 加载状态 -->
      <div v-if="loading" class="flex items-center justify-center py-20">
        <div class="text-center">
          <div
            class="mx-auto mb-4 size-12 animate-spin rounded-full border-4 border-[#1313ec] border-t-transparent"
          ></div>
          <p class="font-medium text-slate-500">加载中...</p>
        </div>
      </div>

      <!-- 主要内容 -->
      <div v-else>
        <slot />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { CONTENT_MAX_WIDTH } from "@/config";
import { AddOutlined } from "@vicons/material";

defineProps<{
  title: string;
  description: string;
  actionText?: string;
  loading?: boolean;
}>();

defineEmits<{
  action: [];
}>();
</script>
