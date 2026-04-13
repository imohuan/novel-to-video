<template>
  <div v-if="imageUrl" class="rounded-lg border border-gray-200 p-4">
    <p class="mb-2 text-sm font-semibold text-slate-700">生成的图像</p>
    <MediaPreview :src="imageUrl" :alt="alt" class="w-full rounded-lg" />
  </div>
</template>

<script setup lang="ts">
import MediaPreview from "@/components/MediaPreview.vue";

defineProps<{
  imageUrl?: string;
  alt: string;
}>();
</script>
