<template>
  <div>
    <label class="mb-2 block text-sm font-semibold text-slate-700">参考图片</label>
    <input
      type="file"
      multiple
      accept="image/*"
      class="w-full rounded-lg border border-gray-200 px-4 py-2"
      @change="handleFileChange"
    />
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{
  change: [files: File[]];
}>();

function handleFileChange(event: Event) {
  const target = event.target as HTMLInputElement;
  if (target.files) {
    emit("change", Array.from(target.files));
  }
}
</script>
