import { ref } from "vue";

export interface DialogOptions {
  title?: string;
  message: string;
  type?: "info" | "success" | "warning" | "error" | "confirm";
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void;
}

interface DialogState extends DialogOptions {
  visible: boolean;
  resolve?: (value: boolean) => void;
}

const dialogState = ref<DialogState>({
  visible: false,
  message: "",
  type: "info",
});

export function useDialog() {
  const showDialog = (options: DialogOptions): Promise<boolean> => {
    return new Promise((resolve) => {
      dialogState.value = {
        ...options,
        visible: true,
        resolve,
      };
    });
  };

  const alert = (message: string, title?: string): Promise<boolean> => {
    return showDialog({
      title: title || "提示",
      message,
      type: "info",
      confirmText: "确定",
    });
  };

  const confirm = (message: string, title?: string): Promise<boolean> => {
    return showDialog({
      title: title || "确认",
      message,
      type: "confirm",
      confirmText: "确定",
      cancelText: "取消",
    });
  };

  const success = (message: string, title?: string): Promise<boolean> => {
    return showDialog({
      title: title || "成功",
      message,
      type: "success",
      confirmText: "确定",
    });
  };

  const error = (message: string, title?: string): Promise<boolean> => {
    return showDialog({
      title: title || "错误",
      message,
      type: "error",
      confirmText: "确定",
    });
  };

  const warning = (message: string, title?: string): Promise<boolean> => {
    return showDialog({
      title: title || "警告",
      message,
      type: "warning",
      confirmText: "确定",
    });
  };

  const closeDialog = (confirmed: boolean) => {
    if (dialogState.value.resolve) {
      dialogState.value.resolve(confirmed);
    }
    dialogState.value.visible = false;
  };

  return {
    dialogState,
    showDialog,
    alert,
    confirm,
    success,
    error,
    warning,
    closeDialog,
  };
}
