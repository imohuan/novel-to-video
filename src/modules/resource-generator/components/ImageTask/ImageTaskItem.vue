<template>
  <div class="relative space-y-3 transition-all duration-300" :class="{ deleting: isDeleting }">
    <!-- 标题行 -->
    <ImageTaskHeader
      :task="task"
      :elapsed-time="elapsedTime"
      :aspect-ratio="aspectRatio"
      :resolution-label="resolutionLabel"
      @use-prompt="$emit('usePrompt', $event)"
      @reference-input="$emit('referenceInput', $event)"
    />

    <!-- 图片网格 -->
    <ImageTaskGrid :task="task" :elapsed-time="elapsedTime" />

    <!-- 底部操作栏 -->
    <ImageTaskActions
      :task="task"
      :open-menu-task-id="openMenuTaskId"
      @regenerate="$emit('regenerate', $event)"
      @reference-output="$emit('referenceOutput', $event)"
      @delete="handleDelete"
      @toggle-menu="$emit('toggleMenu', $event)"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import ImageTaskHeader from "./ImageTaskHeader.vue";
import ImageTaskGrid from "./ImageTaskGrid.vue";
import ImageTaskActions from "./ImageTaskActions.vue";
import type { ImageTask } from "./types";

const props = defineProps<{
  task: ImageTask;
  elapsedTime: number;
  openMenuTaskId: string | null;
}>();

const emit = defineEmits<{
  usePrompt: [prompt: string];
  referenceInput: [task: ImageTask];
  referenceOutput: [task: ImageTask];
  regenerate: [task: ImageTask];
  delete: [taskId: string];
  toggleMenu: [taskId: string];
}>();

const isDeleting = ref(false);

const handleDelete = (taskId: string) => {
  isDeleting.value = true;
  // 等待动画完成后再触发删除事件
  setTimeout(() => {
    emit("delete", taskId);
  }, 400);
};

const aspectRatio = computed(() => {
  if (props.task.imageSize?.width && props.task.imageSize?.height) {
    const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
    const divisor = gcd(props.task.imageSize.width, props.task.imageSize.height);
    const w = props.task.imageSize.width / divisor;
    const h = props.task.imageSize.height / divisor;
    return `${w}:${h}`;
  }

  const sizeStr = props.task.data?.options?.ratio || "";
  if (sizeStr.includes(":")) {
    return sizeStr;
  }

  return "";
});

const resolutionLabel = computed(() => {
  if (props.task.imageSize?.width && props.task.imageSize?.height) {
    const { width, height } = props.task.imageSize;
    const maxDimension = Math.max(width, height);
    const k = Math.round(maxDimension / 1000);
    return `${k}K`;
  }

  const sizeStr = props.task.data?.options?.resolution || "";
  if (sizeStr.trim()) {
    return sizeStr;
  }

  return "";
});
</script>

<style scoped>
.deleting {
  position: absolute;
  width: 100%;
  animation: deleteShrinkRight 0.4s cubic-bezier(0.4, 0, 0.6, 1) forwards;
  transform-origin: right center;
}

@keyframes deleteShrinkRight {
  0% {
    opacity: 1;
    transform: translateX(0) scale(1);
  }

  60% {
    opacity: 0.6;
    transform: translateX(100%) scale(0.3);
  }

  100% {
    opacity: 0;
    transform: translateX(120%) scale(0);
  }
}
</style>
