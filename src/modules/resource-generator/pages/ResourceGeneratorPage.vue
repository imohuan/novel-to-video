<template>
  <div class="flex h-full flex-col">
    <!-- 消息列表区域 -->
    <div
      ref="messageContainer"
      class="h-full flex-1 overflow-x-hidden overflow-y-auto px-4 py-6"
      @scroll="handleScroll"
    >
      <div class="mx-auto max-w-5xl space-y-6">
        <ImageTaskList
          ref="taskListRef"
          @scroll-to-bottom="scrollToBottom"
          @use-prompt="handleUsePrompt"
          @reference-images="handleReferenceImages"
          @reference-output="handleReferenceOutput"
        />
      </div>
    </div>

    <!-- 底部输入区域 -->
    <div class="bg-white px-4 py-4">
      <div
        class="relative mx-auto"
        :class="previewMode && !inputPanelRef?.isFocused && !isDragging ? 'max-w-3xl' : 'max-w-5xl'"
      >
        <!-- 滚动到底部按钮 -->
        <Transition name="fade">
          <button
            v-if="showScrollButton"
            class="absolute right-0 bottom-full z-10 mb-2 flex items-center gap-2 rounded-full bg-gray-100 px-4 py-2 text-sm text-gray-700 shadow-md transition-colors hover:bg-gray-200"
            @click="scrollToBottom"
          >
            <span>回到底部</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </Transition>
        <GeneratorInputPanel
          ref="inputPanelRef"
          :preview-mode="previewMode && !isDragging"
          @generate="handleGenerate"
          @focus="scrollToBottom"
          @dragging="handleDragging"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import GeneratorInputPanel from "../components/GeneratorInputPanel.vue";
import { ImageTaskList } from "../components/ImageTask";
import type { GeneratorConfig } from "../composables/useGeneratorConfig";

const taskListRef = ref<InstanceType<typeof ImageTaskList>>();
const messageContainer = ref<HTMLElement>();
const inputPanelRef = ref<InstanceType<typeof GeneratorInputPanel>>();
const showScrollButton = ref(false);
const previewMode = ref(false);
const isDragging = ref(false);
let previewModeTimer: number | null = null;

function scrollToBottom() {
  if (!messageContainer.value) return;

  const container = messageContainer.value;

  // 滚动到当前的底部
  container.scrollTo({
    top: container.scrollHeight,
    behavior: "smooth",
  });

  // 检查是否真的到达底部，如果没有则继续滚动（处理懒加载图片）
  const checkAndScroll = () => {
    if (!container) return;

    const { scrollTop, scrollHeight, clientHeight } = container;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 5;

    if (!isAtBottom) {
      // 还没到底部，继续滚动
      container.scrollTo({
        top: scrollHeight,
        behavior: "smooth",
      });

      // 100ms 后再次检查（给图片加载时间）
      // setTimeout(checkAndScroll, 100);
    }
  };

  // 延迟检查，给首次滚动动画时间
  setTimeout(checkAndScroll, 300);
}

function handleScroll() {
  if (!messageContainer.value || !taskListRef.value) return;
  const { scrollTop, scrollHeight, clientHeight } = messageContainer.value;

  // 向上滚动到顶部时加载更老的历史数据（阈值50px）
  if (scrollTop < 50) {
    taskListRef.value.loadMoreTasks?.(messageContainer.value);
  }

  // 检查是否在底部（阈值20px，更精确）
  const isAtBottom = scrollHeight - scrollTop - clientHeight < 20;
  showScrollButton.value = !isAtBottom;

  // 防抖处理预览模式切换，避免闪烁（延迟200ms）
  if (previewModeTimer !== null) {
    clearTimeout(previewModeTimer);
  }

  previewModeTimer = window.setTimeout(() => {
    // 滚动距离底部超过150px时才进入预览模式
    const shouldPreview = scrollHeight - scrollTop - clientHeight > 150;
    previewMode.value = shouldPreview;
    previewModeTimer = null;
  }, 200);
}

function handleDragging(dragging: boolean) {
  isDragging.value = dragging;
  // 拖拽时不滚动，只是暂时关闭预览模式
}

async function handleGenerate(prompt: string, referenceImageIds: string[], config: GeneratorConfig) {
  if (!taskListRef.value) return;

  try {
    console.log("生成配置:", {
      prompt,
      referenceImageIds,
      type: config.type,
      model: config.model,
      ratio: config.ratio,
      resolution: config.resolution,
      width: config.width,
      height: config.height,
    });

    await taskListRef.value.createImageTask(prompt, referenceImageIds, config);
  } catch (error) {
    console.error("生成图片失败:", error);
  }
}

function handleUsePrompt(prompt: string) {
  if (inputPanelRef.value) {
    inputPanelRef.value.setPrompt(prompt);
  }
}

function handleReferenceImages(imageUrls: string[]) {
  if (inputPanelRef.value) {
    inputPanelRef.value.addReferenceImages(imageUrls);
  }
}

function handleReferenceOutput(data: { imageUrls: string[]; prompt: string; config: any }) {
  if (inputPanelRef.value) {
    // 设置参考图片（先清空再添加）
    if (data.imageUrls && data.imageUrls.length > 0) {
      inputPanelRef.value.setReferenceImages(data.imageUrls);
    }
    // 设置提示词
    if (data.prompt) {
      inputPanelRef.value.setPrompt(data.prompt);
    }
    // 设置配置
    if (data.config) {
      inputPanelRef.value.setConfig(data.config);
    }
  }
}
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
