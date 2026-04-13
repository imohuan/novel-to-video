<template>
  <Teleport to="body">
    <Transition name="dialog-fade">
      <div
        v-if="dialogState.visible"
        class="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm"
        @click.self="handleCancel"
      >
        <Transition name="dialog-scale">
          <div
            v-if="dialogState.visible"
            class="relative mx-4 w-full max-w-[40%] rounded-2xl bg-white shadow-2xl"
            @click.stop
          >
            <!-- 顶部装饰条 -->
            <div class="h-1.5 rounded-t-2xl" :class="headerColorClass"></div>

            <!-- 内容区域 -->
            <div class="p-6">
              <!-- 图标 + 标题 -->
              <div class="mb-4 flex items-start gap-4">
                <div class="flex size-12 shrink-0 items-center justify-center rounded-full" :class="iconBgClass">
                  <component :is="iconComponent" class="size-6" :class="iconColorClass" />
                </div>
                <div class="flex-1">
                  <h3 class="text-xl font-bold text-slate-900">
                    {{ dialogState.title }}
                  </h3>
                </div>
              </div>

              <!-- 消息内容 -->
              <div class="mb-6 pl-16 leading-relaxed break-words whitespace-pre-wrap text-slate-600">
                {{ dialogState.message }}
              </div>

              <!-- 按钮组 -->
              <div class="flex justify-end gap-3">
                <button
                  v-if="dialogState.type === 'confirm'"
                  class="rounded-lg px-6 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100"
                  @click="handleCancel"
                >
                  {{ dialogState.cancelText || "取消" }}
                </button>
                <button
                  class="rounded-lg px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition-all hover:shadow-xl"
                  :class="confirmButtonClass"
                  @click="handleConfirm"
                >
                  {{ dialogState.confirmText || "确定" }}
                </button>
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useDialog } from "@/composables/useDialog";
import {
  InfoOutlined,
  CheckCircleOutlined,
  WarningAmberOutlined,
  ErrorOutlineOutlined,
  HelpOutlineOutlined,
} from "@vicons/material";

const { dialogState, closeDialog } = useDialog();

const iconComponent = computed(() => {
  switch (dialogState.value.type) {
    case "success":
      return CheckCircleOutlined;
    case "warning":
      return WarningAmberOutlined;
    case "error":
      return ErrorOutlineOutlined;
    case "confirm":
      return HelpOutlineOutlined;
    default:
      return InfoOutlined;
  }
});

const iconBgClass = computed(() => {
  switch (dialogState.value.type) {
    case "success":
      return "bg-green-100";
    case "warning":
      return "bg-amber-100";
    case "error":
      return "bg-red-100";
    case "confirm":
      return "bg-blue-100";
    default:
      return "bg-slate-100";
  }
});

const iconColorClass = computed(() => {
  switch (dialogState.value.type) {
    case "success":
      return "text-green-600";
    case "warning":
      return "text-amber-600";
    case "error":
      return "text-red-600";
    case "confirm":
      return "text-blue-600";
    default:
      return "text-slate-600";
  }
});

const headerColorClass = computed(() => {
  switch (dialogState.value.type) {
    case "success":
      return "bg-gradient-to-r from-green-500 to-emerald-500";
    case "warning":
      return "bg-gradient-to-r from-amber-500 to-orange-500";
    case "error":
      return "bg-gradient-to-r from-red-500 to-rose-500";
    case "confirm":
      return "bg-gradient-to-r from-blue-500 to-indigo-500";
    default:
      return "bg-gradient-to-r from-slate-500 to-gray-500";
  }
});

const confirmButtonClass = computed(() => {
  switch (dialogState.value.type) {
    case "success":
      return "bg-green-600 hover:bg-green-700";
    case "warning":
      return "bg-amber-600 hover:bg-amber-700";
    case "error":
      return "bg-red-600 hover:bg-red-700";
    case "confirm":
      return "bg-blue-600 hover:bg-blue-700";
    default:
      return "bg-slate-600 hover:bg-slate-700";
  }
});

const handleConfirm = async () => {
  if (dialogState.value.onConfirm) {
    await dialogState.value.onConfirm();
  }
  closeDialog(true);
};

const handleCancel = () => {
  if (dialogState.value.onCancel) {
    dialogState.value.onCancel();
  }
  closeDialog(false);
};
</script>

<style scoped>
.dialog-fade-enter-active,
.dialog-fade-leave-active {
  transition: opacity 0.2s ease;
}

.dialog-fade-enter-from,
.dialog-fade-leave-to {
  opacity: 0;
}

.dialog-scale-enter-active,
.dialog-scale-leave-active {
  transition: all 0.2s ease;
}

.dialog-scale-enter-from,
.dialog-scale-leave-to {
  opacity: 0;
  transform: scale(0.95);
}
</style>
