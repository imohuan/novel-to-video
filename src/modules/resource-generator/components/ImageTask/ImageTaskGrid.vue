<template>
  <div class="relative">
    <!-- 错误状态 -->
    <template v-if="task.status === 'error'">
      <div class="grid grid-cols-4 gap-0.5 overflow-hidden rounded">
        <div class="group relative overflow-hidden rounded border border-red-200 bg-red-50">
          <div class="flex min-h-50 flex-col items-center justify-center p-4">
            <div class="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
              <svg class="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div class="mb-2 text-center text-sm font-medium text-red-700">生成失败</div>
            <div v-if="task.error" class="text-center text-xs wrap-break-word text-red-600">
              {{ task.error }}
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- 成功但无图片 -->
    <template v-else-if="task.status === 'success' && (!task.result?.images || task.result.images.length === 0)">
      <div class="grid grid-cols-4 gap-0.5 overflow-hidden rounded">
        <div class="group relative overflow-hidden rounded border border-yellow-200 bg-yellow-50">
          <div class="flex min-h-50 flex-col items-center justify-center p-4">
            <div class="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100">
              <svg class="h-6 w-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div class="mb-2 text-center text-sm font-medium text-yellow-700">未生成图片</div>
            <div class="text-center text-xs text-yellow-600">任务已完成但未返回图片</div>
          </div>
        </div>
      </div>
    </template>

    <!-- 图片网格 -->
    <template v-else>
      <div class="grid grid-cols-4 gap-0.5 overflow-hidden rounded">
        <div
          v-for="item in task.result?.images || []"
          :key="item.url"
          class="group relative overflow-hidden bg-gray-100"
        >
          <template v-if="task.status === 'success' && item.url">
            <MediaPreview
              :disable-drag="false"
              :src="resolveStaticUrl(item.url)"
              :alt="task.data?.prompt"
              class="h-auto w-full"
            />
          </template>
          <template v-else>
            <div class="min-h-50 w-full bg-[rgb(248,249,250)] opacity-10"></div>
          </template>
        </div>
      </div>
    </template>

    <!-- 加载动画 -->
    <template v-if="task.status === 'pending' || task.status === 'processing'">
      <div class="pointer-events-none z-10 h-60 w-full">
        <div class="h-full w-full overflow-hidden rounded bg-black">
          <video
            autoplay
            muted
            loop
            playsinline
            class="h-full w-full object-cover mix-blend-screen"
            src="https://lf3-lv-buz.vlabstatic.com/obj/image-lvweb-buz/ies/lvweb/dreamina_cn/static/media/record-loading-animation.b017f24d.mp4"
          ></video>
        </div>

        <div class="absolute top-0 bottom-0 z-20 w-0.5 bg-white/20" style="left: 25%"></div>
        <div class="absolute top-0 bottom-0 z-20 w-0.5 bg-white/20" style="left: 50%"></div>
        <div class="absolute top-0 bottom-0 z-20 w-0.5 bg-white/20" style="left: 75%"></div>
      </div>
    </template>

    <!-- 进度文字 -->
    <div
      v-if="task.status === 'pending' || task.status === 'processing'"
      class="absolute right-0 bottom-3 left-0 z-20 text-center"
    >
      <div class="text-xs font-medium text-white">{{ task.progress }}%生成中</div>
      <div class="mt-1 text-xs text-white/80">耗时: {{ formatElapsedTime(elapsedTime) }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { resolveStaticUrl } from "@/config";
import MediaPreview from "@/components/MediaPreview.vue";
import { useImageTask } from "./useImageTask";
import type { ImageTask } from "./types";

defineProps<{
  task: ImageTask;
  elapsedTime: number;
}>();

const { formatElapsedTime } = useImageTask();
</script>
