<template>
  <div class="flex flex-col items-center justify-center px-4 py-16">
    <div
      class="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-slate-100 transition-colors"
      :class="iconBgClass"
    >
      <component :is="icon" class="h-12 w-12 text-slate-400 transition-colors" :class="iconClass" />
    </div>

    <h3 class="mb-2 text-lg font-semibold text-slate-900">
      {{ title }}
    </h3>

    <p class="mb-6 max-w-md text-center text-sm text-slate-500">
      {{ description }}
    </p>

    <button
      v-if="actionText"
      class="flex h-11 items-center gap-2 rounded-lg bg-[#1313ec] px-6 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition-all hover:bg-blue-700"
      @click="$emit('action')"
    >
      <AddOutlined class="size-5" />
      {{ actionText }}
    </button>
  </div>
</template>

<script setup lang="ts">
import type { Component } from "vue";
import { AddOutlined } from "@vicons/material";

interface Props {
  icon: Component;
  title: string;
  description: string;
  actionText?: string;
  iconClass?: string;
  iconBgClass?: string;
}

withDefaults(defineProps<Props>(), {
  actionText: "",
  iconClass: "",
  iconBgClass: "",
});

defineEmits<{
  action: [];
}>();
</script>
