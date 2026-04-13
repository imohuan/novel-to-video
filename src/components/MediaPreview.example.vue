<template>
  <div class="p-8">
    <h1 class="mb-8 text-3xl font-bold">MediaPreview 组件使用示例</h1>

    <!-- 示例1: 图片预览 -->
    <section class="mb-12">
      <h2 class="mb-4 text-xl font-semibold">1. 图片预览（默认）</h2>
      <div class="grid grid-cols-3 gap-4">
        <MediaPreview src="https://picsum.photos/seed/demo1/400/300" alt="示例图片1" class="h-48" />
        <MediaPreview src="https://picsum.photos/seed/demo2/400/300" alt="示例图片2" class="h-48" />
        <MediaPreview src="https://picsum.photos/seed/demo3/400/300" alt="示例图片3" class="h-48" />
      </div>
    </section>

    <!-- 示例2: 视频预览 -->
    <section class="mb-12">
      <h2 class="mb-4 text-xl font-semibold">2. 视频预览（使用插槽）</h2>
      <div class="grid grid-cols-2 gap-4">
        <MediaPreview class="h-64">
          <video
            src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
            controls
            class="media-content"
            @click.stop
          />
        </MediaPreview>

        <MediaPreview class="h-64">
          <video
            src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4"
            controls
            class="media-content"
            @click.stop
          />
        </MediaPreview>
      </div>
    </section>

    <!-- 示例3: 自定义全屏内容 -->
    <section class="mb-12">
      <h2 class="mb-4 text-xl font-semibold">3. 自定义全屏内容</h2>
      <div class="grid grid-cols-2 gap-4">
        <MediaPreview class="h-64">
          <!-- 缩略图 -->
          <template #default>
            <img src="https://picsum.photos/seed/thumb/400/300" alt="缩略图" class="media-content" />
            <div class="absolute bottom-2 left-2 rounded bg-black/60 px-2 py-1 text-xs text-white">点击查看高清</div>
          </template>

          <!-- 全屏显示高清图 -->
          <template #fullscreen>
            <img src="https://picsum.photos/seed/hd/1920/1080" alt="高清图" class="fullscreen-media" />
          </template>
        </MediaPreview>

        <MediaPreview class="h-64">
          <!-- 视频封面 -->
          <template #default>
            <div class="relative h-full w-full">
              <img src="https://picsum.photos/seed/video-cover/400/300" alt="视频封面" class="media-content" />
              <div class="absolute inset-0 flex items-center justify-center bg-black/30">
                <div class="rounded-full bg-white/90 p-4">
                  <svg class="h-8 w-8 text-gray-800" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              </div>
            </div>
          </template>

          <!-- 全屏播放视频 -->
          <template #fullscreen>
            <video
              src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
              controls
              autoplay
              class="fullscreen-media"
              @click.stop
            />
          </template>
        </MediaPreview>
      </div>
    </section>

    <!-- 示例4: 在卡片中使用 -->
    <section class="mb-12">
      <h2 class="mb-4 text-xl font-semibold">4. 在卡片中使用</h2>
      <div class="grid grid-cols-3 gap-4">
        <div v-for="item in cardItems" :key="item.id" class="overflow-hidden rounded-lg border bg-white shadow">
          <MediaPreview class="h-48">
            <img :src="item.image" :alt="item.title" class="media-content" />
          </MediaPreview>
          <div class="p-4">
            <h3 class="font-semibold">{{ item.title }}</h3>
            <p class="mt-1 text-sm text-gray-600">{{ item.description }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 示例5: 响应式网格 -->
    <section class="mb-12">
      <h2 class="mb-4 text-xl font-semibold">5. 响应式图片网格</h2>
      <div class="grid grid-cols-2 gap-2 md:grid-cols-4">
        <MediaPreview
          v-for="i in 8"
          :key="i"
          :src="`https://picsum.photos/seed/grid${i}/300/300`"
          :alt="`网格图片 ${i}`"
          class="aspect-square"
        />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import MediaPreview from "./MediaPreview.vue";

const cardItems = ref([
  {
    id: 1,
    title: "古风山水",
    description: "适合仙侠场景的山水背景",
    image: "https://picsum.photos/seed/card1/400/300",
  },
  {
    id: 2,
    title: "人物特写",
    description: "角色特写参考图",
    image: "https://picsum.photos/seed/card2/400/300",
  },
  {
    id: 3,
    title: "云海仙境",
    description: "壮观的云海背景",
    image: "https://picsum.photos/seed/card3/400/300",
  },
]);
</script>

<style scoped>
/* 自定义样式 */
</style>
