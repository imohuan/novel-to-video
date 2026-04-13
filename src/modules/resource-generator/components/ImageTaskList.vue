<template>
  <div class="relative w-full space-y-8">
    <!-- 没有更多数据提示 - 固定在视口顶部中央 -->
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

    <!-- 消息列表 -->
    <div v-for="task in tasks" :key="task.id" class="space-y-10">
      <!-- 用户发送的消息（提示词） - 无头像，灰色背景，右侧对齐 -->
      <!-- <div class="flex justify-end pb-6">
        <MediaPreview v-for="img in task.referenceImagePaths" :key="img" :src="resolveStaticUrl(img)" alt="参考图片"
          class="w-10!" />
        <div class="inline-block rounded-lg bg-slate-100 px-4 py-2.5">
          <div class="text-sm text-slate-800">{{ task.data?.prompt }}</div>
        </div>
      </div> -->

      <!-- AI 回复的消息（生成的图片） - 无头像，无背景 -->
      <div class="space-y-3">
        <!-- 标题行 -->
        <div class="flex items-end gap-4">
          <!-- 参考图片堆叠效果 -->
          <div
            v-if="task.referenceImagePaths.length > 0"
            class="relative h-12 shrink-0"
            :style="{ width: getStackedImagesWidth(task.referenceImagePaths.length) }"
          >
            <div class="absolute top-1 left-0 flex">
              <div
                v-for="(img, index) in task.referenceImagePaths.slice(0, 3)"
                :key="img"
                class="relative h-12 w-9 shrink-0 rounded border border-slate-200 bg-white shadow-sm transition-transform hover:z-10 hover:scale-105"
                :style="{
                  marginLeft: index > 0 ? '-12px' : '0',
                  transform: `rotate(${getRotation(index)}deg)`,
                  zIndex: task.referenceImagePaths.length - index,
                }"
              >
                <MediaPreview :src="resolveStaticUrl(img)" alt="参考图片" class="h-full w-full object-cover" />
                <!-- 引用图标 -->
                <div
                  v-if="index === 0"
                  @click="referenceInputImages(task)"
                  class="absolute bottom-0 -left-2 flex h-5 w-5 items-center justify-center rounded-full bg-white shadow-sm"
                >
                  <svg class="h-3 w-3 text-slate-500 opacity-35" fill="currentColor" viewBox="0 0 24 24">
                    <path
                      d="M7.06 10.154c-.2 0-.392.03-.583.059.062-.209.126-.42.228-.61.102-.277.262-.517.42-.758.134-.261.368-.438.54-.661.18-.217.426-.362.621-.542.191-.189.442-.283.64-.416.209-.12.39-.251.584-.314l.484-.199a.535.535 0 0 0 .313-.624l-.19-.757a.556.556 0 0 0-.669-.406l-.618.154c-.243.045-.503.168-.792.28-.285.127-.615.213-.922.418-.309.196-.665.359-.979.62-.304.271-.671.505-.942.849-.296.321-.589.659-.816 1.043-.263.366-.441.768-.63 1.165-.17.398-.308.804-.42 1.199a10.833 10.833 0 0 0-.344 2.187c-.03.644-.013 1.18.025 1.568.013.182.038.36.056.483l.023.15.023-.005a4.038 4.038 0 1 0 3.948-4.883Zm9.871 0c-.2 0-.392.03-.583.059.062-.209.125-.42.228-.61.102-.277.262-.517.42-.758.133-.261.367-.438.54-.661.18-.217.426-.362.62-.542.192-.189.442-.283.641-.416.209-.12.39-.251.584-.314l.483-.199a.535.535 0 0 0 .314-.624l-.19-.757a.556.556 0 0 0-.67-.406l-.617.154c-.244.045-.503.168-.792.28-.284.128-.615.213-.922.419-.31.195-.665.359-.98.62-.304.27-.67.505-.942.848-.296.321-.588.659-.815 1.043-.263.366-.442.768-.63 1.165-.17.398-.308.804-.42 1.199a10.832 10.832 0 0 0-.345 2.187c-.03.644-.012 1.18.025 1.568.014.182.039.36.057.483l.022.15.024-.005a4.038 4.038 0 1 0 3.948-4.883Z"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <!-- 提示词和元数据 -->
          <div class="flex-1 overflow-hidden">
            <div class="line-clamp-1 text-sm transition-all hover:line-clamp-none">
              <span class="break-all text-slate-800 select-text">{{ getPrompt(task.data?.prompt || "") }}</span>
              <button
                @click="usePrompt(task.data?.prompt || '')"
                class="ml-2 inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-1 text-xs whitespace-nowrap text-slate-600 transition-colors hover:bg-slate-200 hover:text-slate-800"
                title="使用这个提示词"
              >
                <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
                使用提示词
              </button>
            </div>
            <div class="mt-1 flex flex-wrap items-center gap-2 font-mono text-xs text-slate-500">
              <span class="rounded">
                {{ getModelName(task.data?.model || "") }}
              </span>
              <span class="inline-block h-2.5 w-px bg-slate-300"></span>
              <span>{{ getAspectRatio(task) }}</span>
              <span class="inline-block h-2.5 w-px bg-slate-300"></span>
              <span>{{ getResolutionLabel(task) }}</span>
              <template v-if="true">
                <span class="inline-block h-2.5 w-px bg-slate-300 font-serif"></span>
                <span class="underline">{{ formatElapsedTime(getTaskElapsedTime(task)) }}</span>
              </template>
            </div>
          </div>
        </div>

        <!-- 图片网格 - 设置最小高度 -->
        <div class="relative">
          <!-- 错误状态 - 显示错误信息UI -->
          <template v-if="task.status === 'error'">
            <div class="grid grid-cols-4 gap-0.5 overflow-hidden rounded">
              <div class="group relative overflow-hidden rounded border border-red-200 bg-red-50">
                <div class="flex min-h-50 flex-col items-center justify-center p-4">
                  <div class="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                    <svg class="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <div class="mb-2 text-center text-sm font-medium text-red-700">生成失败</div>
                  <div v-if="task.error" class="text-center text-xs break-words text-red-600">
                    {{ task.error }}
                  </div>
                </div>
              </div>
            </div>
          </template>

          <!-- 成功状态但无图片时显示错误UI -->
          <template v-else-if="task.status === 'success' && (!task.result?.images || task.result.images.length === 0)">
            <div class="grid grid-cols-4 gap-0.5 overflow-hidden rounded">
              <div class="group relative overflow-hidden rounded border border-yellow-200 bg-yellow-50">
                <div class="flex min-h-50 flex-col items-center justify-center p-4">
                  <div class="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100">
                    <svg class="h-6 w-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <div class="mb-2 text-center text-sm font-medium text-yellow-700">未生成图片</div>
                  <div class="text-center text-xs text-yellow-600">任务已完成但未返回图片</div>
                </div>
              </div>
            </div>
          </template>

          <!-- 有图片时显示图片网格 -->
          <template v-else>
            <div class="grid grid-cols-4 gap-0.5 overflow-hidden rounded">
              <div
                v-for="item in task.result?.images || []"
                :key="item.url"
                class="group relative overflow-hidden bg-gray-100"
              >
                <!-- 成功状态 - 显示图片 -->
                <template v-if="task.status === 'success' && item.url">
                  <MediaPreview
                    :disable-drag="false"
                    :src="resolveStaticUrl(item.url)"
                    :alt="task.data?.prompt"
                    class="h-auto w-full"
                  />
                </template>

                <!-- 加载中或其他状态 - 显示占位 -->
                <template v-else>
                  <div class="min-h-50 w-full bg-[rgb(248,249,250)] opacity-10"></div>
                </template>
              </div>
            </div>
          </template>

          <!-- 视频动态层 - 覆盖整个grid，仅在加载时显示 装饰性分割线 - 仅在加载时显示 -->
          <template v-if="task.status === 'pending' || task.status === 'processing'">
            <div class="pointer-events-none z-10 h-60 w-full">
              <div class="h-full w-full overflow-hidden rounded bg-black">
                <video
                  autoplay
                  muted
                  loop
                  playsinline
                  class="h-full w-full object-cover mix-blend-screen"
                  src="https://lf3-lv-buz.vlabstatic.com/obj/image-lvweb-buz/ies/lvweb/dreamina_cn/static/media/record-loading-animation.b017f24d.mp4"
                ></video>
              </div>

              <div class="absolute top-0 bottom-0 z-20 w-0.5 bg-white/20" style="left: 25%"></div>
              <div class="absolute top-0 bottom-0 z-20 w-0.5 bg-white/20" style="left: 50%"></div>
              <div class="absolute top-0 bottom-0 z-20 w-0.5 bg-white/20" style="left: 75%"></div>
            </div>
          </template>

          <!-- 进度文字 - 仅在加载时显示 -->
          <div
            v-if="task.status === 'pending' || task.status === 'processing'"
            class="absolute right-0 bottom-3 left-0 z-20 text-center"
          >
            <div class="text-xs font-medium text-white">{{ task.progress }}%生成中</div>
            <div class="mt-1 text-xs text-white/80">耗时: {{ formatElapsedTime(getTaskElapsedTime(task)) }}</div>
          </div>
        </div>

        <!-- 底部操作栏 -->
        <div class="flex items-center space-x-1">
          <!-- 重新生成按钮 -->
          <div class="p-1">
            <button
              @click="regenerateImage(task)"
              class="flex h-8 items-center justify-center rounded-md bg-[#e8eaed] px-4 font-medium text-slate-700 transition-all duration-200 hover:bg-[#dee0e3] active:scale-95"
            >
              <svg
                class="mr-2 h-4 w-4"
                viewBox="0 0 24 24"
                preserveAspectRatio="xMidYMid meet"
                fill="none"
                role="presentation"
                xmlns="http://www.w3.org/2000/svg"
              >
                <g>
                  <path
                    data-follow-fill="currentColor"
                    d="M3.764 8.02a2.5 2.5 0 0 1 2.5-2.5H17.03a2.5 2.5 0 0 1 2.5 2.5V9.8a3.25 3.25 0 0 1 2-.082V8.019a4.5 4.5 0 0 0-4.5-4.5H6.264a4.5 4.5 0 0 0-4.5 4.5v7.932a4.5 4.5 0 0 0 4.5 4.5h5.837a2.436 2.436 0 0 1-.05-.57v-1.43H6.263a2.5 2.5 0 0 1-2.5-2.5V8.019Zm17.67 3.964a1 1 0 0 0-1.41-.004l-5.773 5.707a.25.25 0 0 0-.074.178v2.366c0 .138.112.25.25.25h2.347a.25.25 0 0 0 .178-.075l5.71-5.791a1 1 0 0 0-.006-1.41l-1.221-1.22Z"
                    clip-rule="evenodd"
                    fill-rule="evenodd"
                    fill="currentColor"
                  ></path>
                </g>
              </svg>
              <span class="text-[14px] leading-none">重新生成</span>
            </button>
          </div>

          <!-- 引用按钮 -->
          <div class="p-1">
            <button
              @click="referenceOutputImages(task)"
              class="flex h-8 items-center justify-center rounded-md bg-[#e8eaed] px-4 font-medium text-slate-700 transition-all duration-200 hover:bg-[#dee0e3] active:scale-95"
            >
              <svg class="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
              <span class="text-[14px] leading-none">引用</span>
            </button>
          </div>

          <!-- 更多操作按钮 -->
          <div class="relative p-1">
            <button
              @click.stop="toggleMenu(task.id)"
              class="flex h-8 w-10 items-center justify-center rounded-md bg-[#e8eaed] font-medium text-slate-700 transition-all duration-200 hover:bg-[#dee0e3] active:scale-95"
            >
              <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z"
                />
              </svg>
            </button>

            <!-- 下拉菜单 - 删除按钮 -->
            <div v-if="openMenuTaskId === task.id" @click.stop class="absolute -top-1/2 left-full z-50 translate-y-1/2">
              <div class="group rounded-[14px] p-1 shadow-2xl transition-all duration-300 hover:bg-white">
                <button
                  @click="deleteTask(task.id)"
                  class="flex h-8 items-center rounded-md px-4 font-medium whitespace-nowrap text-slate-700 transition-all duration-200 group-hover:bg-[#f1f3f5] group-hover:text-red-500 active:scale-95"
                >
                  <svg class="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                  <span class="text-[14px] leading-none">删除该批次结果</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- 底部提示 -->
        <!-- <div class="text-xs text-slate-400">以上内容由 AI 生成</div> -->
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick, watch } from "vue";
import { imageService } from "@/services/api/image.service";
import { resolveStaticUrl } from "@/config";
import MediaPreview from "@/components/MediaPreview.vue";
import type { GeneratorConfig } from "../composables/useGeneratorConfig";
import { useImagePathCache } from "../composables/useImagePathCache";

const emit = defineEmits<{
  scrollToBottom: [];
  maintainScrollPosition: [oldHeight: number];
  usePrompt: [prompt: string];
  referenceImages: [imageUrls: string[]];
}>();

interface ImageTaskData {
  prompt: string;
  referenceImageIds?: string[];
  model: string;
  options?: any;
}

interface ImageTransformResult {
  url: string;
  success: boolean;
  originalFormat?: string;
  error?: string;
}

interface ImageTaskResult {
  images: ImageTransformResult[];
  processedResponse: string;
}

interface ImageTask {
  id: string;
  status: "pending" | "processing" | "success" | "error";
  progress: number;
  message?: string;
  error?: string;
  data?: ImageTaskData;
  result?: ImageTaskResult;
  referenceImagePaths: string[];
  imageSize?: { width: number; height: number };
  createdAt?: number;
  updatedAt?: number;
}

const tasks = ref<ImageTask[]>([]);
const eventSources = new Map<string, EventSource>();

// 下拉菜单状态
const openMenuTaskId = ref<string | null>(null);

// 使用全局图片路径缓存
const { getImagePaths } = useImagePathCache();

// 全局滴答计数器 - 每秒递增，用于触发响应式更新
const tickCounter = ref(0);
let elapsedTimeInterval: ReturnType<typeof setInterval> | null = null;

// 监听 tasks 变化，自动获取缺失的 referenceImagePaths
watch(
  () => tasks.value.length,
  async () => {
    // 收集所有需要获取路径的 referenceImageIds
    const idsToFetch = new Set<string>();

    tasks.value.forEach((task) => {
      const referenceImageIds = task.data?.referenceImageIds ?? [];
      if (referenceImageIds.length > 0 && task.referenceImagePaths.length === 0) {
        referenceImageIds.forEach((id: string) => idsToFetch.add(id));
      }
    });

    // 批量获取图片路径（优先从缓存读取）
    if (idsToFetch.size > 0) {
      try {
        // 预加载所有需要的路径到缓存
        await getImagePaths(Array.from(idsToFetch));

        // 更新所有任务的 referenceImagePaths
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

// 分页状态
const currentPage = ref(1);
const pageSize = 10;
const hasMore = ref(true);
const isLoadingMore = ref(false);

// 没有更多数据提示状态
const showNoMoreMessage = ref(false);
let noMoreMessageTimer: ReturnType<typeof setTimeout> | null = null;

function getPrompt(prompt: string) {
  // 删除最后一个方括号及其内容
  const lastBracketIndex = prompt.lastIndexOf("[");
  if (lastBracketIndex === -1) {
    return prompt;
  }
  return prompt.substring(0, lastBracketIndex).trim();
}

function usePrompt(prompt: string) {
  // 提取纯净的提示词（去除配置信息）
  const cleanPrompt = getPrompt(prompt);
  emit("usePrompt", cleanPrompt);
}

function referenceInputImages(task: ImageTask) {
  // 获取任务生成的所有图片URL
  const imageUrls = task.referenceImagePaths?.map((url) => resolveStaticUrl(url)).filter(Boolean) || [];
  if (imageUrls.length > 0) {
    emit("referenceImages", imageUrls);
  }
}

function referenceOutputImages(task: ImageTask) {
  // 获取任务生成的所有图片URL
  const imageUrls = task.result?.images?.map((item) => resolveStaticUrl(item.url)).filter(Boolean) || [];
  if (imageUrls.length > 0) {
    emit("referenceImages", imageUrls);
  }
}

function getModelName(modelFull: string) {
  const [driver, model] = modelFull.split(":");
  if (!model) return driver;
  return model;
}

// 加载更多任务
async function loadMoreTasks(scrollContainer?: HTMLElement) {
  if (isLoadingMore.value || !hasMore.value) {
    // 如果已经没有更多数据,显示提示
    if (!hasMore.value && tasks.value.length > 0) {
      showNoMoreDataMessage();
    }
    return;
  }

  isLoadingMore.value = true;
  const nextPage = currentPage.value + 1;

  // 记录当前滚动高度
  const oldScrollHeight = scrollContainer?.scrollHeight || 0;

  try {
    const data = await imageService.listTasks(nextPage, pageSize);

    if (data && Array.isArray(data)) {
      const newTasks = data.map((task: any) => {
        const taskData = task.data ? JSON.parse(task.data) : {};
        const taskResult = task.result ? JSON.parse(task.result) : {};

        const mappedTask: ImageTask = {
          id: task.id,
          status: task.status,
          progress: task.progress || 0,
          data: taskData,
          result: taskResult,
          error: task.error,
          referenceImagePaths: [],
          createdAt: task.createdAt,
          updatedAt: task.updatedAt,
        };

        return mappedTask;
      });

      // 将老数据添加到开头（新数据在后面）
      tasks.value = [...newTasks, ...tasks.value];
      currentPage.value = nextPage;

      // 检查是否还有更多数据
      if (data.length < pageSize) {
        hasMore.value = false;
        // 显示没有更多数据提示
        showNoMoreDataMessage();
      }

      // 通知父组件保持滚动位置
      await nextTick();
      if (scrollContainer) {
        const newScrollHeight = scrollContainer.scrollHeight;
        scrollContainer.scrollTop = newScrollHeight - oldScrollHeight;
      }

      // 为完成的任务初始化尺寸
      for (const task of newTasks) {
        if (task.status === "success") {
          initializeTaskDimensions(task);
          await new Promise((resolve) => setTimeout(resolve, 10));
        }
      }

      // 为未完成的任务连接SSE
      newTasks.forEach((task) => {
        if (task.status === "pending" || task.status === "processing") {
          connectSSE(task.id);
        }
      });
    }
  } catch (error) {
    console.error("Failed to load more tasks:", error);
  } finally {
    isLoadingMore.value = false;
  }
}

// 显示"没有更多数据"提示,3秒后自动隐藏
function showNoMoreDataMessage() {
  // 清除之前的定时器
  if (noMoreMessageTimer) {
    clearTimeout(noMoreMessageTimer);
  }

  // 显示提示
  showNoMoreMessage.value = true;

  // 3秒后自动隐藏
  noMoreMessageTimer = setTimeout(() => {
    showNoMoreMessage.value = false;
    noMoreMessageTimer = null;
  }, 3000);
}

// 启动计时器，每秒递增滴答计数器以触发响应式更新
function startElapsedTimeTimer() {
  if (elapsedTimeInterval) {
    clearInterval(elapsedTimeInterval);
  }

  elapsedTimeInterval = setInterval(() => {
    tickCounter.value++;
  }, 1000);
}
function getTaskElapsedTime(task: ImageTask): number {
  // 触发响应式依赖
  tickCounter.value;

  // 如果任务已完成，使用 updatedAt - createdAt
  if (task.status === "success" || task.status === "error") {
    if (task.createdAt && task.updatedAt) {
      return Math.floor((task.updatedAt - task.createdAt) / 1000);
    }
    return 0;
  }

  // 如果任务还在进行中，使用 (当前时间 - createdAt)
  if (task.createdAt) {
    const baseTime = Math.floor((Date.now() - task.createdAt) / 1000);
    return baseTime;
  }

  // 如果没有 createdAt，返回 0
  return 0;
}

// 格式化耗时显示
function formatElapsedTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return mins > 0 ? `${mins}:${secs}s` : `${secs}s`;
}

// Load existing tasks on mount
onMounted(async () => {
  // 添加全局点击事件监听，用于关闭下拉菜单
  document.addEventListener("click", closeMenu);

  // 启动计时器以触发响应式更新
  startElapsedTimeTimer();

  try {
    const data = await imageService.listTasks(1, pageSize);
    if (data && Array.isArray(data)) {
      tasks.value = data.map((task: any) => {
        const taskData = task.data ? JSON.parse(task.data) : {};
        const taskResult = task.result ? JSON.parse(task.result) : {};

        const mappedTask: ImageTask = {
          id: task.id,
          status: task.status,
          progress: task.progress || 0,
          data: taskData,
          result: taskResult,
          error: task.error,
          referenceImagePaths: [],
          createdAt: task.createdAt,
          updatedAt: task.updatedAt,
        };

        return mappedTask;
      });

      // 检查是否还有更多数据
      if (data.length < pageSize) {
        hasMore.value = false;
      }

      // 为完成的任务初始化尺寸
      for (const task of tasks.value) {
        if (task.status === "success") {
          initializeTaskDimensions(task);
          // Small delay between each image load to avoid blocking
          await new Promise((resolve) => setTimeout(resolve, 10));
        }
      }

      // Connect SSE for unfinished tasks
      tasks.value.forEach((task) => {
        if (task.status === "pending" || task.status === "processing") {
          connectSSE(task.id);
        }
      });

      // 等待所有图片加载完成后再滚动到底部
      await nextTick();
      // 使用 requestAnimationFrame 确保DOM完全渲染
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

// Create image generation task
async function createImageTask(prompt: string, referenceImageIds: string[] = [], config: GeneratorConfig) {
  try {
    // 根据模式拼接不同的配置信息
    let enhancedPrompt = prompt;
    config.prompt = prompt;

    if (config.type === "image") {
      // 图片模式：拼接尺寸、分辨率等信息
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
      // 视频模式：拼接时长、比例等信息
      const videoDetails = [];
      if (config.ratio) videoDetails.push(`尺寸: ${config.ratio}`);
      if (config.resolution) videoDetails.push(`分辨率: ${config.resolution}`);
      if (config.duration) videoDetails.push(`时长: ${config.duration}秒`);

      if (videoDetails.length > 0) {
        enhancedPrompt = `${prompt} [${videoDetails.join(", ")}]`;
      }
    }

    const option: ImageTaskData = { prompt: enhancedPrompt, referenceImageIds, model: config.model, options: config };
    console.log({ option });
    // return;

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

    // 新任务添加到末尾（最新的在下面）
    tasks.value.push(task);

    connectSSE(task.id);

    // 通知父组件滚动到底部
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

// SSE 重连配置
const MAX_RECONNECT_ATTEMPTS = 5;
const RECONNECT_DELAY = 2000; // 2秒
const reconnectAttempts = new Map<string, number>();

// Connect SSE stream
function connectSSE(taskId: string, isReconnect = false) {
  if (eventSources.has(taskId) && !isReconnect) {
    return;
  }

  // 如果是重连，先关闭旧连接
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

    // 连接成功，重置重连计数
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

    // 检查任务状态，如果任务还在进行中则尝试重连
    const task = tasks.value.find((t) => t.id === taskId);
    if (task && (task.status === "pending" || task.status === "processing")) {
      const attempts = reconnectAttempts.get(taskId) || 0;

      if (attempts < MAX_RECONNECT_ATTEMPTS) {
        reconnectAttempts.set(taskId, attempts + 1);
        console.log(`Attempting to reconnect (${attempts + 1}/${MAX_RECONNECT_ATTEMPTS}) for task ${taskId}...`);

        // 延迟重连
        setTimeout(() => {
          connectSSE(taskId, true);
        }, RECONNECT_DELAY);
      } else {
        console.error(`Max reconnection attempts reached for task ${taskId}`);
        reconnectAttempts.delete(taskId);
        // 标记任务为错误状态
        if (task) {
          task.status = "error";
          task.error = "连接失败，请刷新页面重试";
        }
      }
    } else {
      // 任务已完成或不存在，清理重连计数
      reconnectAttempts.delete(taskId);
    }
  };

  eventSource.onopen = () => {
    console.log(`SSE connection opened for task ${taskId}`);
  };
}

// Update task status
function updateTask(taskId: string, data: any) {
  const task = tasks.value.find((t) => t.id === taskId);
  if (task) {
    task.status = data.status;
    task.progress = data.progress;
    task.message = data.message;
    if (data.result) {
      task.result = data.result;
    }
    if (data.error) {
      task.error = data.error;
    }
    // Initialize dimensions when task completes
    initializeTaskDimensions(task);
  }
}

// Load image dimensions
async function loadImageDimensions(task: ImageTask, imageUrl: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      // Force reactive update by creating a new object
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

// Initialize task with image dimensions
async function initializeTaskDimensions(task: ImageTask) {
  if (task.status === "success" && task.result?.images?.[0]?.url) {
    await nextTick();
    await loadImageDimensions(task, task.result.images[0].url);
  }
}

// Regenerate image
function regenerateImage(task: ImageTask) {
  const prompt = task.data?.options?.prompt || getPrompt(task.data?.prompt || "");
  const referenceImageIds = task.data?.referenceImageIds || [];
  createImageTask(prompt, referenceImageIds, task.data?.options);
}

// Toggle dropdown menu
function toggleMenu(taskId: string) {
  if (openMenuTaskId.value === taskId) {
    openMenuTaskId.value = null;
  } else {
    openMenuTaskId.value = taskId;
  }
}

// Close menu when clicking outside
function closeMenu() {
  openMenuTaskId.value = null;
}

// Delete task
async function deleteTask(taskId: string) {
  try {
    // 关闭菜单
    closeMenu();

    // 关闭该任务的 SSE 连接
    const eventSource = eventSources.get(taskId);
    if (eventSource) {
      eventSource.close();
      eventSources.delete(taskId);
    }

    // 调用 API 删除任务
    await imageService.deleteTask(taskId);

    // 从列表中移除任务
    tasks.value = tasks.value.filter((t) => t.id !== taskId);
  } catch (error) {
    console.error("Failed to delete task:", error);
    alert("删除失败，请重试");
  }
}

// Get rotation angle for stacked images
function getRotation(index: number): number {
  const rotations = [-8, 5, -8]; // Rotation angles for first 3 images
  return rotations[index] || 0;
}

// Calculate width for stacked images container
function getStackedImagesWidth(count: number): string {
  const imageWidth = 36; // 9 * 4 = 36px (w-9 in Tailwind)
  const overlap = 12; // 12px overlap between images
  const maxImages = Math.min(count, 3); // Maximum 3 images displayed

  if (maxImages === 1) {
    return `${imageWidth}px`;
  }

  // Width = first image + (remaining images * (width - overlap))
  const totalWidth = imageWidth + (maxImages - 1) * (imageWidth - overlap);
  return `${totalWidth}px`;
}

// Calculate aspect ratio from task's image dimensions or size string
function getAspectRatio(task: ImageTask): string {
  // Try to get from actual image dimensions first
  if (task.imageSize?.width && task.imageSize?.height) {
    const { width, height } = task.imageSize;
    const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
    const divisor = gcd(width, height);
    const ratio = `${width / divisor}:${height / divisor}`;
    // console.log(`Aspect ratio for task ${task.id}:`, ratio, task.imageSize);
    return ratio;
  }

  // Fallback to size from data
  const size = task.data?.options.ratio;
  if (!size) return "21:9";

  const [width, height] = size.split("x").map(Number);
  if (!width || !height) return "21:9";

  // Calculate GCD to simplify ratio
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const divisor = gcd(width, height);

  return `${width / divisor}:${height / divisor}`;
}

// Calculate resolution label from task's image dimensions or size string
function getResolutionLabel(task: ImageTask): string {
  // Try to get from actual image dimensions first
  if (task.imageSize?.width && task.imageSize?.height) {
    const { width, height } = task.imageSize;
    const maxDimension = Math.max(width, height);

    if (maxDimension >= 3840) return "4K";
    if (maxDimension >= 2560) return "2.5K";
    if (maxDimension >= 1920) return "2K";
    if (maxDimension >= 1280) return "1K";
    return "HD";
  }

  // Fallback to size from data
  const size = task.data?.options.ratio;
  if (!size) return "2K";

  const [width, height] = size.split("x").map(Number);
  if (!width || !height) return "2K";

  // Use the larger dimension to determine resolution
  const maxDimension = Math.max(width, height);

  // Resolution thresholds
  if (maxDimension >= 3840) return "4K";
  if (maxDimension >= 2560) return "2.5K";
  if (maxDimension >= 1920) return "2K";
  if (maxDimension >= 1280) return "1K";

  return "HD";
}

// Cleanup on unmount
onUnmounted(() => {
  document.removeEventListener("click", closeMenu);
  eventSources.forEach((eventSource) => eventSource.close());
  eventSources.clear();
  reconnectAttempts.clear();

  // 清除定时器
  if (noMoreMessageTimer) {
    clearTimeout(noMoreMessageTimer);
  }
  if (elapsedTimeInterval) {
    clearInterval(elapsedTimeInterval);
  }
});

defineExpose({
  createImageTask,
  loadMoreTasks,
});
</script>

<style scoped>
/* 滑动淡入淡出动画 */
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
