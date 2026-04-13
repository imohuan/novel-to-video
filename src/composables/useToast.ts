import { ref } from "vue";

export interface ToastOptions {
  message: string;
  type?: "info" | "success" | "warning" | "error";
  duration?: number;
}

export interface Toast extends ToastOptions {
  id: number;
  visible: boolean;
}

const toasts = ref<Toast[]>([]);
let toastId = 0;

export function useToast() {
  const showToast = (options: ToastOptions) => {
    const id = toastId++;
    const toast: Toast = {
      id,
      message: options.message,
      type: options.type || "info",
      duration: options.duration || 3000,
      visible: true,
    };

    toasts.value.push(toast);

    // 自动移除
    setTimeout(() => {
      removeToast(id);
    }, toast.duration);
  };

  const removeToast = (id: number) => {
    const index = toasts.value.findIndex((t) => t.id === id);
    if (index > -1) {
      toasts.value[index].visible = false;
      // 等待动画结束后移除
      setTimeout(() => {
        toasts.value.splice(index, 1);
      }, 300);
    }
  };

  const info = (message: string, duration?: number) => {
    showToast({ message, type: "info", duration });
  };

  const success = (message: string, duration?: number) => {
    showToast({ message, type: "success", duration });
  };

  const warning = (message: string, duration?: number) => {
    showToast({ message, type: "warning", duration });
  };

  const error = (message: string, duration?: number) => {
    showToast({ message, type: "error", duration });
  };

  return {
    toasts,
    showToast,
    removeToast,
    info,
    success,
    warning,
    error,
  };
}
