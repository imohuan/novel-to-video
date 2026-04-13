<template>
  <div class="relative w-full space-y-8">
    <!-- 没有更多数据提示 -->
    <Transition name="slide-fade">
      <div v-if="showNoMoreMessage" class="pointer-events-none fixed top-20 left-1/2 z-50 -translate-x-1/2">
        <div class="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600 shadow-lg">
          没有更多数据了
        </div>
      </div>
    </Transition>

    <!-- 加载更多指示器 -->
    <div v-if="isLoadingMore" class="flex justify-center py-4">
      <div class="text-sm text-slate-500">加载中...</div>
    </div>

    <!-- 空状态 -->
    <div
      v-if="tasks.length === 0 && !isLoadingMore"
      class="flex flex-col items-center justify-center py-20 text-center"
    >
      <div class="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-slate-100">
        <svg class="h-10 w-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      </div>
      <div class="text-lg font-medium text-slate-600">开始你的创作之旅</div>
      <div class="mt-2 text-sm text-slate-400">输入描述并点击生成，开始创建精美图片</div>
    </div>

    <!-- 任务列表 -->
    <div v-for="task in tasks" :key="task.id" class="space-y-10">
      <ImageTaskItem
        :task="task"
        :elapsed-time="getTaskElapsedTime(task)"
        :open-menu-task-id="openMenuTaskId"
        @use-prompt="handleUsePrompt"
        @reference-input="handleReferenceInput"
        @reference-output="handleReferenceOutput"
        @regenerate="handleRegenerate"
        @delete="handleDelete"
        @toggle-menu="toggleMenu"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick, watch, computed } from "vue";
import { imageService } from "@/services/api/image.service";
import { resolveStaticUrl } from "@/config";
import { ImageTaskItem, useImageTask } from "./index";
import type { ImageTask } from "./types";
import type { GeneratorConfig } from "../../composables/useGeneratorConfig";
import { useImagePathCache } from "../../composables/useImagePathCache";
import { useTaskStore } from "@/stores";

const emit = defineEmits<{
  scrollToBottom: [];
  maintainScrollPosition: [oldHeight: number];
  usePrompt: [prompt: string];
  referenceImages: [imageUrls: string[]];
  referenceOutput: [data: { imageUrls: string[]; prompt: string; config: any }];
}>();

const taskStore = useTaskStore();
const tasks = computed(() => taskStore.tasks);
const openMenuTaskId = ref<string | null>(null);
const { getPrompt } = useImageTask();
const { getImagePaths } = useImagePathCache();

// 分页状态
const currentPage = ref(1);
const pageSize = 10;
const hasMore = ref(true);
const isLoadingMore = ref(false);
const showNoMoreMessage = ref(false);
let noMoreMessageTimer: ReturnType<typeof setTimeout> | null = null;

// 全局滴答计数器
const tickCounter = ref(0);
let elapsedTimeInterval: ReturnType<typeof setInterval> | null = null;

// 监听 tasks 变化，自动获取缺失的 referenceImagePaths
watch(
  () => tasks.value.length,
  async () => {
    const idsToFetch = new Set<string>();

    tasks.value.forEach((task) => {
      const referenceImageIds = task.data?.referenceImageIds ?? [];
      if (referenceImageIds.length > 0 && task.referenceImagePaths.length === 0) {
        referenceImageIds.forEach((id: string) => idsToFetch.add(id));
      }
    });

    if (idsToFetch.size > 0) {
      try {
        await getImagePaths(Array.from(idsToFetch));

        for (const task of tasks.value) {
          const referenceImageIds = task.data?.referenceImageIds ?? [];
          if (referenceImageIds.length > 0 && task.referenceImagePaths.length === 0) {
            task.referenceImagePaths = await getImagePaths(referenceImageIds);
          }
        }
      } catch (error) {
        console.error("Failed to fetch reference image paths:", error);
      }
    }
  },
  { deep: true },
);

function getTaskElapsedTime(task: ImageTask): number {
  tickCounter.value;

  if (task.status === "success" || task.status === "error") {
    if (task.createdAt && task.updatedAt) {
      return Math.floor((task.updatedAt - task.createdAt) / 1000);
    }
    return 0;
  }

  if (task.createdAt) {
    return Math.floor((Date.now() - task.createdAt) / 1000);
  }

  return 0;
}

function startElapsedTimeTimer() {
  if (elapsedTimeInterval) {
    clearInterval(elapsedTimeInterval);
  }

  elapsedTimeInterval = setInterval(() => {
    tickCounter.value++;
  }, 1000);
}

function showNoMoreDataMessage() {
  if (noMoreMessageTimer) {
    clearTimeout(noMoreMessageTimer);
  }

  showNoMoreMessage.value = true;

  noMoreMessageTimer = setTimeout(() => {
    showNoMoreMessage.value = false;
    noMoreMessageTimer = null;
  }, 3000);
}

async function loadMoreTasks(scrollContainer?: HTMLElement) {
  if (isLoadingMore.value || !hasMore.value) {
    if (!hasMore.value && tasks.value.length > 0) {
      showNoMoreDataMessage();
    }
    return;
  }

  isLoadingMore.value = true;
  const nextPage = currentPage.value + 1;
  const oldScrollHeight = scrollContainer?.scrollHeight || 0;

  try {
    const data = await imageService.listTasks(nextPage, pageSize);

    if (data && Array.isArray(data)) {
      const newTasks = data.map((task: any) => {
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

      // 使用 store 添加任务（会自动处理 SSE 连接）
      taskStore.setTasks([...newTasks, ...tasks.value]);
      currentPage.value = nextPage;

      if (data.length < pageSize) {
        hasMore.value = false;
        showNoMoreDataMessage();
      }

      await nextTick();
      if (scrollContainer) {
        const newScrollHeight = scrollContainer.scrollHeight;
        scrollContainer.scrollTop = newScrollHeight - oldScrollHeight;
      }

      for (const task of newTasks) {
        if (task.status === "success") {
          initializeTaskDimensions(task);
          await new Promise((resolve) => setTimeout(resolve, 10));
        }
      }
    }
  } catch (error) {
    console.error("Failed to load more tasks:", error);
  } finally {
    isLoadingMore.value = false;
  }
}

async function createImageTask(prompt: string, referenceImageIds: string[] = [], config: GeneratorConfig) {
  try {
    let enhancedPrompt = prompt;
    config.prompt = prompt;

    if (config.type === "image") {
      const imageDetails = [];
      if (config.ratio) imageDetails.push(`尺寸: ${config.ratio}`);
      if (config.resolution) imageDetails.push(`分辨率: ${config.resolution}`);
      if (config.width && config.height) {
        imageDetails.push(`像素: ${config.width}x${config.height}`);
      }

      if (imageDetails.length > 0) {
        enhancedPrompt = `${prompt} [${imageDetails.join(", ")}]`;
      }
    } else if (config.type === "video") {
      const videoDetails = [];
      if (config.ratio) videoDetails.push(`尺寸: ${config.ratio}`);
      if (config.resolution) videoDetails.push(`分辨率: ${config.resolution}`);
      if (config.duration) videoDetails.push(`时长: ${config.duration}秒`);

      if (videoDetails.length > 0) {
        enhancedPrompt = `${prompt} [${videoDetails.join(", ")}]`;
      }
    }

    const option = { prompt: enhancedPrompt, referenceImageIds, model: config.model, options: config };
    const data = await imageService.createTask(option);

    const task: ImageTask = {
      id: data.id,
      status: "pending",
      progress: 0,
      message: "Task created",
      data: option,
      referenceImagePaths: [],
      createdAt: Date.now(),
    };

    // 使用 store 添加任务（会自动处理 SSE 连接）
    taskStore.addTask(task);

    await nextTick();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        emit("scrollToBottom");
      });
    });

    return task;
  } catch (error) {
    console.error("Failed to create task:", error);
    throw error;
  }
}

async function loadImageDimensions(task: ImageTask, imageUrl: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      task.imageSize = { width: img.width, height: img.height };
      console.log(`Loaded dimensions for task ${task.id}:`, task.imageSize);
      resolve();
    };
    img.onerror = () => {
      console.error("Failed to load image dimensions:", imageUrl);
      resolve();
    };
    img.src = resolveStaticUrl(imageUrl);
  });
}

async function initializeTaskDimensions(task: ImageTask) {
  if (task.status === "success" && task.result?.images?.[0]?.url) {
    await nextTick();
    await loadImageDimensions(task, task.result.images[0].url);
  }
}

function handleUsePrompt(prompt: string) {
  const cleanPrompt = getPrompt(prompt);
  emit("usePrompt", cleanPrompt);
}

function handleReferenceInput(task: ImageTask) {
  const imageUrls = task.referenceImagePaths?.map((url) => resolveStaticUrl(url)).filter(Boolean) || [];
  if (imageUrls.length > 0) {
    emit("referenceImages", imageUrls);
  }
}

function handleReferenceOutput(task: ImageTask) {
  const imageUrls = task.referenceImagePaths?.map((url) => resolveStaticUrl(url)).filter(Boolean) || [];
  const prompt = task.data?.options?.prompt || getPrompt(task.data?.prompt || "");
  const config = task.data?.options;

  if (imageUrls.length > 0 || prompt || config) {
    emit("referenceOutput", { imageUrls, prompt, config });
  }
}

function handleRegenerate(task: ImageTask) {
  const prompt = task.data?.options?.prompt || getPrompt(task.data?.prompt || "");
  const referenceImageIds = task.data?.referenceImageIds || [];
  createImageTask(prompt, referenceImageIds, task.data?.options);
}

async function toggleMenu(taskId: string) {
  if (openMenuTaskId.value === taskId) {
    openMenuTaskId.value = null;
  } else {
    openMenuTaskId.value = taskId;
  }
}

function closeMenu() {
  openMenuTaskId.value = null;
}

async function handleDelete(taskId: string) {
  try {
    closeMenu();

    // 使用 store 删除任务（会自动处理 SSE 连接关闭）
    taskStore.removeTask(taskId);
    await imageService.deleteTask(taskId);
  } catch (error) {
    console.error("Failed to delete task:", error);
  }
}

onMounted(async () => {
  document.addEventListener("click", closeMenu);
  startElapsedTimeTimer();

  try {
    const data = await imageService.listTasks(1, pageSize);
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

      if (data.length < pageSize) {
        hasMore.value = false;
      }

      for (const task of loadedTasks) {
        if (task.status === "success") {
          initializeTaskDimensions(task);
          await new Promise((resolve) => setTimeout(resolve, 10));
        }
      }

      // 使用 store 设置任务（会自动处理 SSE 连接）
      taskStore.setTasks(loadedTasks);

      await nextTick();
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          emit("scrollToBottom");
        });
      });
    }
  } catch (error) {
    console.error("Failed to load tasks:", error);
  }
});

onUnmounted(() => {
  document.removeEventListener("click", closeMenu);

  // 清理定时器
  if (noMoreMessageTimer) {
    clearTimeout(noMoreMessageTimer);
  }
  if (elapsedTimeInterval) {
    clearInterval(elapsedTimeInterval);
  }

  // 注意：不在这里清理 SSE 连接，因为它们由 store 全局管理
  // 如果需要在组件卸载时清理，可以调用 taskStore.cleanup()
});

defineExpose({
  createImageTask,
  loadMoreTasks,
});
</script>

<style scoped>
.slide-fade-enter-active {
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.slide-fade-leave-active {
  transition: all 0.3s ease-out;
}

.slide-fade-enter-from {
  opacity: 0;
  transform: translateY(-20px) scale(0.95);
}

.slide-fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
