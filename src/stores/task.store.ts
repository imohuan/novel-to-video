import { defineStore } from "pinia";
import { ref } from "vue";
import { imageService } from "@/services/api/image.service";
import type { ImageTask } from "@/modules/resource-generator/components/ImageTask/types";

// SSE 重连配置
const MAX_RECONNECT_ATTEMPTS = 5;
const RECONNECT_DELAY = 2000;

export const useTaskStore = defineStore("task", () => {
  // 状态
  const tasks = ref<ImageTask[]>([]);
  const eventSources = new Map<string, EventSource>();
  const reconnectAttempts = new Map<string, number>();
  const isInitialized = ref(false);

  // SSE 连接管理
  function connectSSE(taskId: string, isReconnect = false) {
    if (eventSources.has(taskId) && !isReconnect) {
      return;
    }

    if (isReconnect) {
      const oldEventSource = eventSources.get(taskId);
      if (oldEventSource) {
        oldEventSource.close();
        eventSources.delete(taskId);
      }
    }

    const streamUrl = imageService.getTaskStream(taskId);
    const eventSource = new EventSource(streamUrl);
    eventSources.set(taskId, eventSource);

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      updateTask(taskId, data);

      reconnectAttempts.delete(taskId);

      if (data.status === "success" || data.status === "error") {
        eventSource.close();
        eventSources.delete(taskId);
        reconnectAttempts.delete(taskId);
      }
    };

    eventSource.onerror = (error) => {
      console.error(`SSE connection error for task ${taskId}:`, error);
      eventSource.close();
      eventSources.delete(taskId);

      const task = tasks.value.find((t) => t.id === taskId);
      if (task && (task.status === "pending" || task.status === "processing")) {
        const attempts = reconnectAttempts.get(taskId) || 0;

        if (attempts < MAX_RECONNECT_ATTEMPTS) {
          reconnectAttempts.set(taskId, attempts + 1);
          console.log(`Attempting to reconnect (${attempts + 1}/${MAX_RECONNECT_ATTEMPTS}) for task ${taskId}...`);

          setTimeout(() => {
            connectSSE(taskId, true);
          }, RECONNECT_DELAY);
        } else {
          console.error(`Max reconnection attempts reached for task ${taskId}`);
          reconnectAttempts.delete(taskId);
          if (task) {
            task.status = "error";
            task.error = "连接失败，请刷新页面重试";
          }
        }
      } else {
        reconnectAttempts.delete(taskId);
      }
    };

    eventSource.onopen = () => {
      console.log(`SSE connection opened for task ${taskId}`);
    };
  }

  // 更新任务状态
  function updateTask(taskId: string, data: any) {
    const task = tasks.value.find((t) => t.id === taskId);
    if (task) {
      task.status = data.status;
      task.progress = data.progress;
      task.message = data.message;
      task.updatedAt = Date.now();

      if (data.result) {
        task.result = data.result;
      }
      if (data.error) {
        task.error = data.error;
      }
    }
  }

  // 添加任务
  function addTask(task: ImageTask) {
    const existingIndex = tasks.value.findIndex((t) => t.id === task.id);
    if (existingIndex !== -1) {
      tasks.value[existingIndex] = task;
    } else {
      tasks.value.push(task);
    }

    // 如果任务是 pending 或 processing 状态，自动连接 SSE
    if (task.status === "pending" || task.status === "processing") {
      connectSSE(task.id);
    }
  }

  // 删除任务
  function removeTask(taskId: string) {
    const eventSource = eventSources.get(taskId);
    if (eventSource) {
      eventSource.close();
      eventSources.delete(taskId);
      reconnectAttempts.delete(taskId);
    }

    const index = tasks.value.findIndex((t) => t.id === taskId);
    if (index !== -1) {
      tasks.value.splice(index, 1);
    }
  }

  // 获取任务
  function getTask(taskId: string): ImageTask | undefined {
    return tasks.value.find((t) => t.id === taskId);
  }

  // 批量添加任务
  function setTasks(newTasks: ImageTask[]) {
    tasks.value = newTasks;

    // 为所有 pending 或 processing 的任务连接 SSE
    newTasks.forEach((task) => {
      if (task.status === "pending" || task.status === "processing") {
        connectSSE(task.id);
      }
    });
  }

  // 清理所有连接
  function cleanup() {
    eventSources.forEach((eventSource) => eventSource.close());
    eventSources.clear();
    reconnectAttempts.clear();
  }

  // 初始化（可选，用于从服务器加载初始任务列表）
  async function initialize() {
    if (isInitialized.value) {
      return;
    }

    try {
      const data = await imageService.listTasks(1, 10);
      if (data && Array.isArray(data)) {
        const loadedTasks = data.map((task: any) => {
          const taskData = task.data ? JSON.parse(task.data) : {};
          const taskResult = task.result ? JSON.parse(task.result) : {};

          return {
            id: task.id,
            status: task.status,
            progress: task.progress || 0,
            data: taskData,
            result: taskResult,
            error: task.error,
            referenceImagePaths: [],
            createdAt: task.createdAt,
            updatedAt: task.updatedAt,
          } as ImageTask;
        });

        setTasks(loadedTasks);
        isInitialized.value = true;
      }
    } catch (error) {
      console.error("Failed to initialize image task store:", error);
    }
  }

  // 重置 store
  function reset() {
    cleanup();
    tasks.value = [];
    isInitialized.value = false;
  }

  return {
    // 状态
    tasks,
    isInitialized,

    // 方法
    connectSSE,
    updateTask,
    addTask,
    removeTask,
    getTask,
    setTasks,
    cleanup,
    initialize,
    reset,
  };
});
