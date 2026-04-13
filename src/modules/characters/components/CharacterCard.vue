<template>
  <div
    class="group relative flex cursor-pointer flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all hover:shadow-md"
    @click="$emit('click', character)"
  >
    <!-- 删除按钮 - 悬停时显示 -->
    <button
      class="absolute top-3 right-3 z-10 flex size-8 items-center justify-center rounded-lg bg-white/90 text-red-500 opacity-0 shadow-md backdrop-blur-sm transition-all group-hover:opacity-100 hover:bg-red-500 hover:text-white"
      @click.stop="handleDelete"
      title="删除角色"
    >
      <DeleteOutlined class="size-4" />
    </button>

    <!-- 使用 ResourceCard 显示图片/视频 -->
    <div class="relative w-full border-b border-gray-100">
      <ResourceCard
        v-if="firstResource"
        :resource="firstResource"
        :selectable="false"
        :show-info="false"
        :clickable="false"
        :enable-fullscreen="true"
        aspect-ratio="aspect-9/12"
        image-object-fit="cover"
        card-class="border-0 rounded-none"
      />
      <div v-else-if="character.imageUrl" class="flex h-full w-full items-center justify-center bg-slate-100">
        <img :src="character.imageUrl" :alt="character.name" class="h-full w-full object-cover" />
      </div>
      <div v-else class="flex h-full w-full items-center justify-center bg-slate-100">
        <PersonOutlined class="size-16 text-slate-300" />
      </div>
    </div>

    <div class="p-4">
      <h3 class="mb-1.5 text-base font-bold text-slate-900">{{ character.name }}</h3>
      <p class="line-clamp-2 text-sm text-slate-500">{{ character.description || "暂无描述" }}</p>
      <div class="mt-3 border-t border-gray-50 pt-3 text-xs text-slate-400">
        创建于 {{ formatDate(character.createdAt) }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { Character } from "@/types";
import ResourceCard from "@/components/ResourceCard.vue";
import { PersonOutlined, DeleteOutlined } from "@vicons/material";

const props = defineProps<{
  character: Character;
}>();

const emit = defineEmits<{
  click: [character: Character];
  delete: [character: Character];
}>();

// 获取第一个资源
const firstResource = computed(() => {
  if (props.character.resources && props.character.resources.length > 0) {
    return props.character.resources[0];
  }
  return null;
});

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("zh-CN");
}

function handleDelete() {
  emit("delete", props.character);
}
</script>
