<template>
  <div class="flex justify-center transition-all duration-300">
    <div
      :class="[
        'w-full border border-slate-200 bg-white shadow-[0_8px_40px_-12px_rgba(0,0,0,0.1)] transition-all duration-300 hover:shadow-xl',
        previewMode && !isFocused ? 'rounded-2xl p-4' : 'rounded-4xl p-6',
      ]"
    >
      <!-- 顶部：头像与输入框 -->
      <div class="mb-1 flex items-start gap-4">
        <ImageUploadPreview
          :images="images"
          :is-expanded="isExpanded"
          :hovered-index="hoveredIndex"
          :preview-mode="isPreviewMode && !isFocused"
          @add-image="addImage"
          @remove-image="removeImage"
          @mouse-enter="handleMouseEnter"
          @mouse-leave="handleMouseLeave"
          @card-hover="handleCardHover"
          @card-leave="handleCardLeave"
          @dragging-change="handleDraggingChange"
        />
        <div
          :class="[
            'flex-1 py-2 transition-all duration-300',
            isPreviewMode && !isFocused ? 'h-10 max-h-20' : 'h-32 max-h-48',
          ]"
        >
          <textarea
            ref="textareaRef"
            v-model="prompt"
            placeholder="描述想要生成的图片"
            class="h-full w-full resize-none border-none bg-transparent text-lg text-slate-900 placeholder-slate-500 outline-none focus:ring-0"
            :class="[isPreviewMode && !isFocused ? 'overflow-hidden' : '']"
            @paste="handlePaste"
            @focus="handleFocus"
            @blur="handleBlur"
            @keydown="handleKeydown"
          ></textarea>
        </div>

        <!-- 预览模式下的发布按钮 -->
        <button
          v-if="isPreviewMode && !isFocused"
          :disabled="isGenerating || !prompt.trim()"
          class="flex size-10 items-center justify-center rounded-full bg-slate-900 text-white shadow-lg transition-all hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-slate-900"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="size-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18" />
          </svg>
        </button>
      </div>

      <!-- 底部：工具栏 (预览模式且未聚焦时隐藏) -->
      <GeneratorToolbar
        v-if="!isPreviewMode || isFocused"
        ref="toolbarRef"
        @submit="handleSubmit"
        @insert-quotes="insertQuotes"
        :disabled="isGenerating || !prompt.trim()"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import ImageUploadPreview from "./ImageUploadPreview.vue";
import GeneratorToolbar from "./GeneratorToolbar.vue";
import { useImageStack } from "../composables/useImageStack";
import type { GeneratorConfig } from "../composables/useGeneratorConfig";

const props = defineProps<{
  previewMode?: boolean;
}>();

const prompt = ref("");
const isGenerating = ref(false);
const isFocused = ref(false);
const textareaRef = ref<HTMLTextAreaElement | null>(null);
const toolbarRef = ref<InstanceType<typeof GeneratorToolbar> | null>(null);

const isPreviewMode = computed(() => props.previewMode ?? false);

const {
  images,
  isExpanded,
  hoveredIndex,
  addImage,
  removeImage,
  getUploadIds,
  clearImages,
  handleMouseEnter,
  handleMouseLeave,
  handleCardHover,
  handleCardLeave,
  setDragging,
} = useImageStack();

const emit = defineEmits<{
  generate: [prompt: string, referenceImageIds: string[], config: GeneratorConfig];
  focus: [];
  dragging: [isDragging: boolean];
}>();

function handleSubmit(config: GeneratorConfig) {
  if (!prompt.value.trim() || isGenerating.value) return;

  isGenerating.value = true;
  const referenceImageIds = getUploadIds();
  emit("generate", prompt.value, referenceImageIds, config);

  // 清空输入框
  setTimeout(() => {
    prompt.value = "";
    isGenerating.value = false;
  }, 500);
}

function handleKeydown(event: KeyboardEvent) {
  // 检测 Ctrl+Enter 或 Cmd+Enter (Mac)
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
    event.preventDefault(); // 阻止默认行为（如换行）

    // 检查是否有内容
    if (!prompt.value.trim() || isGenerating.value) return;

    // 获取工具栏的配置并提交
    if (toolbarRef.value) {
      const config = toolbarRef.value.getConfig();
      handleSubmit(config);
    }
  }
}

function handleFocus() {
  isFocused.value = true;
  emit("focus");
}

function handleBlur() {
  isFocused.value = false;
}

function handleDraggingChange(isDragging: boolean) {
  setDragging(isDragging);
  emit("dragging", isDragging);
}

function insertQuotes() {
  const textarea = textareaRef.value;
  if (!textarea) return;

  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const text = prompt.value;

  // 在光标位置插入两个引号
  const before = text.substring(0, start);
  const selected = text.substring(start, end);
  const after = text.substring(end);

  prompt.value = before + '""' + selected + after;

  // 等待 DOM 更新后设置光标位置
  setTimeout(() => {
    textarea.focus();
    // 将光标定位到两个引号中间
    const newPosition = start + 1;
    textarea.setSelectionRange(newPosition, newPosition);
  }, 0);
}

function setPrompt(newPrompt: string) {
  prompt.value = newPrompt;
  // 聚焦到输入框
  setTimeout(() => {
    textareaRef.value?.focus();
  }, 0);
}

function addReferenceImages(imageUrls: string[]) {
  imageUrls.forEach((url) => {
    addImage(url);
  });
}

function setReferenceImages(imageUrls: string[]) {
  // 先清空现有图片，再添加新图片
  clearImages();
  imageUrls.forEach((url) => {
    addImage(url);
  });
}

async function handlePaste(event: ClipboardEvent) {
  const items = event.clipboardData?.items;
  if (!items) return;

  // 遍历剪贴板项目，查找图片
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (!item) continue;

    // 检查是否为图片类型
    if (item.type.indexOf("image") !== -1) {
      event.preventDefault(); // 阻止默认粘贴行为

      const file = item.getAsFile();
      if (file) {
        // 创建预览URL
        const reader = new FileReader();
        const previewUrl = await new Promise<string>((resolve) => {
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.readAsDataURL(file);
        });

        // 上传文件到服务器
        const formData = new FormData();
        formData.append("file", file);
        formData.append("type", "image");

        try {
          const { uploadService } = await import("@/services/api");
          const result = await uploadService.uploadFile(formData);
          // 添加图片，包含上传后的ID
          addImage(previewUrl, result.id);
        } catch (error) {
          console.error("上传图片失败:", error);
          // 即使上传失败，也添加预览（但没有uploadId）
          addImage(previewUrl);
        }
      }
      break; // 只处理第一张图片
    }
  }
}

defineExpose({
  setPrompt,
  addReferenceImages,
  setReferenceImages,
  isFocused,
  setConfig: (config: GeneratorConfig) => {
    // 通过ref调用GeneratorToolbar的setConfig方法
    if (toolbarRef.value) {
      toolbarRef.value.setConfig(config);
    }
  },
});
</script>
