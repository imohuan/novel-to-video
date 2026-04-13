<template>
  <div class="space-y-6">
    <div>
      <label class="mb-2 block text-sm font-semibold text-slate-700">角色名称</label>
      <input
        :value="modelValue.name"
        type="text"
        class="w-full rounded-lg border border-gray-200 px-4 py-2 focus:border-[#1313ec] focus:outline-none"
        placeholder="输入角色名称"
        @input="updateField('name', ($event.target as HTMLInputElement).value)"
      />
    </div>

    <div>
      <label class="mb-2 block text-sm font-semibold text-slate-700">角色描述</label>
      <textarea
        :value="modelValue.description"
        rows="4"
        class="w-full rounded-lg border border-gray-200 px-4 py-2 focus:border-[#1313ec] focus:outline-none"
        placeholder="描述角色的外貌、性格等特征"
        @input="updateField('description', ($event.target as HTMLTextAreaElement).value)"
      ></textarea>
    </div>

    <div>
      <label class="mb-2 block text-sm font-semibold text-slate-700">生成提示词</label>
      <textarea
        :value="modelValue.prompt"
        rows="3"
        class="w-full rounded-lg border border-gray-200 px-4 py-2 focus:border-[#1313ec] focus:outline-none"
        placeholder="输入用于生成角色图像的提示词"
        @input="updateField('prompt', ($event.target as HTMLTextAreaElement).value)"
      ></textarea>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Character } from "@/types";

const props = defineProps<{
  modelValue: Character;
}>();

const emit = defineEmits<{
  "update:modelValue": [value: Character];
}>();

function updateField(field: keyof Character, value: string) {
  emit("update:modelValue", {
    ...props.modelValue,
    [field]: value,
  });
}
</script>
