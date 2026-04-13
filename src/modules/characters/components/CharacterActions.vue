<template>
  <div class="flex gap-4">
    <button
      class="flex-1 rounded-lg bg-[#1313ec] py-3 font-bold text-white transition-all hover:bg-blue-700"
      :disabled="generating"
      @click="$emit('generate')"
    >
      {{ generating ? "生成中..." : "生成角色图像" }}
    </button>
    <button
      class="flex-1 rounded-lg border border-gray-200 py-3 font-bold text-slate-700 transition-all hover:bg-gray-50"
      @click="$emit('save')"
    >
      保存角色
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  generating: boolean;
}>();

defineEmits<{
  generate: [];
  save: [];
}>();
</script>
