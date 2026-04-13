<template>
  <Teleport to="body">
    <div class="fixed top-4 right-4 z-[10000] flex flex-col gap-3">
      <TransitionGroup name="toast">
        <div
          v-for="toast in toasts"
          :key="toast.id"
          class="flex max-w-md min-w-[320px] items-start gap-3 rounded-xl border bg-white p-4 shadow-2xl"
          :class="borderClass(toast.type)"
        >
          <!-- 图标 -->
          <div class="flex size-10 shrink-0 items-center justify-center rounded-full" :class="iconBgClass(toast.type)">
            <component :is="getIcon(toast.type)" class="size-5" :class="iconColorClass(toast.type)" />
          </div>

          <!-- 内容 -->
          <div class="flex-1 pt-0.5">
            <p class="text-sm leading-relaxed font-medium whitespace-pre-wrap text-slate-800">
              {{ toast.message }}
            </p>
          </div>

          <!-- 关闭按钮 -->
          <button
            class="shrink-0 rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
            @click="removeToast(toast.id)"
          >
            <CloseOutlined class="size-4" />
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { useToast } from "@/composables/useToast";
import {
  InfoOutlined,
  CheckCircleOutlined,
  WarningAmberOutlined,
  ErrorOutlineOutlined,
  CloseOutlined,
} from "@vicons/material";

const { toasts, removeToast } = useToast();

const getIcon = (type?: string) => {
  switch (type) {
    case "success":
      return CheckCircleOutlined;
    case "warning":
      return WarningAmberOutlined;
    case "error":
      return ErrorOutlineOutlined;
    default:
      return InfoOutlined;
  }
};

const iconBgClass = (type?: string) => {
  switch (type) {
    case "success":
      return "bg-green-100";
    case "warning":
      return "bg-amber-100";
    case "error":
      return "bg-red-100";
    default:
      return "bg-blue-100";
  }
};

const iconColorClass = (type?: string) => {
  switch (type) {
    case "success":
      return "text-green-600";
    case "warning":
      return "text-amber-600";
    case "error":
      return "text-red-600";
    default:
      return "text-blue-600";
  }
};

const borderClass = (type?: string) => {
  switch (type) {
    case "success":
      return "border-green-200";
    case "warning":
      return "border-amber-200";
    case "error":
      return "border-red-200";
    default:
      return "border-blue-200";
  }
};
</script>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}

.toast-enter-from {
  opacity: 0;
  transform: translateX(100%);
}

.toast-leave-to {
  opacity: 0;
  transform: translateX(50%) scale(0.8);
}

.toast-move {
  transition: transform 0.3s ease;
}
</style>
