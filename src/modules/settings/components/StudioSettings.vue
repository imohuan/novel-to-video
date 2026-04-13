<template>
  <div class="flex h-screen bg-background-light text-slate-900 dark:bg-background-dark dark:text-slate-100">
    <!-- 左侧固定侧边栏 -->
    <aside class="flex h-full w-64 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div class="flex items-center gap-3 p-6">
        <div class="hidden h-8 w-8 items-center justify-center rounded-lg bg-primary">
          <MovieOutlined class="size-4 text-white" />
        </div>
        <span class="text-xl font-bold tracking-tight">设置</span>
      </div>
      <nav class="mt-4 flex-1 space-y-8 px-4">
        <div>
          <p class="mb-4 px-2 text-[10px] font-bold tracking-widest text-slate-400 uppercase dark:text-slate-500">
            系统配置
          </p>
          <ul class="space-y-1">
            <li>
              <button
                :class="[
                  'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  currentSection === 'openai'
                    ? 'bg-slate-100 text-primary dark:bg-slate-800'
                    : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800',
                ]"
                @click="scrollToSection('openai')"
              >
                <SettingsOutlined class="size-5" />基础设置
              </button>
            </li>
            <li>
              <button
                :class="[
                  'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  currentSection === 'image'
                    ? 'bg-slate-100 text-primary dark:bg-slate-800'
                    : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800',
                ]"
                @click="scrollToSection('image')"
              >
                <ImageOutlined class="size-5" />图片生成
              </button>
            </li>
            <li>
              <button
                :class="[
                  'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  currentSection === 'video'
                    ? 'bg-slate-100 text-primary dark:bg-slate-800'
                    : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800',
                ]"
                @click="scrollToSection('video')"
              >
                <VideocamOutlined class="size-5" />视频生成
              </button>
            </li>
          </ul>
        </div>
        <div>
          <p class="mb-4 px-2 text-[10px] font-bold tracking-widest text-slate-400 uppercase dark:text-slate-500">
            工作空间
          </p>
          <ul class="space-y-1">
            <li>
              <button
                :class="[
                  'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  currentSection === 'workspace'
                    ? 'bg-slate-100 text-primary dark:bg-slate-800'
                    : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800',
                ]"
                @click="scrollToSection('workspace')"
              >
                <FolderOutlined class="size-5" />项目管理
              </button>
            </li>
          </ul>
        </div>
      </nav>
    </aside>

    <!-- 右侧主内容区 -->
    <main class="flex h-full flex-1 flex-col">
      <!-- 固定顶部栏 -->
      <header
        class="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-8 dark:border-slate-800 dark:bg-slate-900"
      >
        <div class="flex items-center gap-4 text-sm">
          <span class="text-slate-400 dark:text-slate-500">设置</span>
          <span class="text-slate-300 dark:text-slate-600">/</span>
          <span class="font-medium">系统配置</span>
        </div>
        <div class="flex items-center gap-3">
          <button
            class="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            :disabled="isSaving"
            @click="saveSettings"
          >
            <SyncOutlined v-if="isSaving" class="size-4" />
            <SaveOutlined v-else class="size-4" />
            <span>{{ isSaving ? "保存中..." : "保存更改" }}</span>
          </button>
        </div>
      </header>

      <!-- 可滚动内容区 -->
      <div ref="scrollContainer" class="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950">
        <div class="max-w-5xl p-8">
          <div
            v-if="saveStatus"
            class="mb-6 flex items-center gap-3 rounded-xl p-4"
            :class="
              saveStatus === 'success'
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400'
                : 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400'
            "
          >
            <CheckCircleOutlined v-if="saveStatus === 'success'" class="size-5" />
            <ErrorOutlined v-else class="size-5" />
            <span class="text-sm font-medium">{{ saveMessage }}</span>
          </div>
          <section id="section-openai" class="mb-12">
            <div class="mb-8">
              <h2 class="mb-1 text-2xl font-bold">OpenAI 配置</h2>
              <p class="text-sm text-slate-500 dark:text-slate-400">配置您的 OpenAI API 连接信息</p>
            </div>
            <div
              class="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <div class="flex flex-col gap-2">
                <label class="text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-300"
                  >Base URL</label
                >
                <input
                  v-model="settings.baseUrl"
                  type="text"
                  class="h-11 rounded-lg border border-slate-200 bg-white px-4 text-sm transition-all outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-800"
                  placeholder="https://api.openai.com/v1"
                  @blur="fetchModels"
                />
                <p class="text-xs text-slate-500 dark:text-slate-400">OpenAI API 的基础地址</p>
              </div>
              <div class="flex flex-col gap-2">
                <label class="text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-300"
                  >API Key</label
                >
                <div class="relative">
                  <input
                    v-model="settings.apiKey"
                    :type="showApiKey ? 'text' : 'password'"
                    class="h-11 w-full rounded-lg border border-slate-200 bg-white px-4 pr-12 text-sm transition-all outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-800"
                    placeholder="sk-..."
                    @blur="fetchModels"
                  />
                  <button
                    type="button"
                    class="absolute top-1/2 right-3 -translate-y-1/2 rounded p-1.5 transition-colors hover:bg-slate-100 dark:hover:bg-slate-700"
                    @click="showApiKey = !showApiKey"
                  >
                    <VisibilityOutlined v-if="!showApiKey" class="size-5 text-slate-400" />
                    <VisibilityOffOutlined v-else class="size-5 text-slate-400" />
                  </button>
                </div>
                <p class="text-xs text-slate-500 dark:text-slate-400">您的 OpenAI API 密钥</p>
              </div>
            </div>
          </section>
          <section id="section-image" class="mb-12">
            <div class="mb-8">
              <h2 class="mb-1 text-2xl font-bold">图片生成配置</h2>
              <p class="text-sm text-slate-500 dark:text-slate-400">配置图片生成模型和提示词模板</p>
            </div>
            <div
              class="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <div class="flex flex-col gap-2">
                <label class="text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-300"
                  >图片生成模型</label
                >
                <div class="relative">
                  <input
                    v-model="modelSearchQuery"
                    type="text"
                    class="h-11 w-full rounded-lg border border-slate-200 bg-white px-4 pr-12 text-sm transition-all outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-800"
                    placeholder="搜索或选择模型..."
                    @focus="showModelDropdown = true"
                    @input="filterModels"
                  />
                  <SearchOutlined class="absolute top-1/2 right-3 size-5 -translate-y-1/2 text-slate-400" />
                  <div
                    v-if="showModelDropdown"
                    class="absolute z-10 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-800"
                  >
                    <div v-if="isLoadingModels" class="p-4 text-center text-sm text-slate-500 dark:text-slate-400">
                      加载模型列表中...
                    </div>
                    <div
                      v-else-if="filteredModels.length === 0"
                      class="p-4 text-center text-sm text-slate-500 dark:text-slate-400"
                    >
                      {{ models.length === 0 ? "请先配置 API Key 以获取模型列表" : "未找到匹配的模型" }}
                    </div>
                    <button
                      v-for="model in filteredModels"
                      :key="model"
                      class="w-full px-4 py-2 text-left text-sm transition-colors hover:bg-slate-50 dark:hover:bg-slate-700"
                      :class="
                        settings.imageModel === model
                          ? 'bg-primary/5 font-semibold text-primary'
                          : 'text-slate-700 dark:text-slate-300'
                      "
                      @click="selectModel(model)"
                    >
                      {{ model }}
                    </button>
                  </div>
                </div>
                <p class="text-xs text-slate-500 dark:text-slate-400">选择用于生成图片的 AI 模型</p>
              </div>
              <div class="flex flex-col gap-2">
                <label class="text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-300"
                  >图片生成提示词</label
                >
                <textarea
                  v-model="settings.imagePromptTemplate"
                  rows="4"
                  class="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm transition-all outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-800"
                  placeholder="输入图片生成的默认提示词模板..."
                ></textarea>
                <p class="text-xs text-slate-500 dark:text-slate-400">用于生成分镜图片的提示词模板</p>
              </div>
            </div>
          </section>
          <section id="section-video" class="mb-12">
            <div class="mb-8">
              <h2 class="mb-1 text-2xl font-bold">视频生成配置</h2>
              <p class="text-sm text-slate-500 dark:text-slate-400">配置视频生成的提示词模板</p>
            </div>
            <div
              class="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <div class="flex flex-col gap-2">
                <label class="text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-300"
                  >视频生成提示词</label
                >
                <textarea
                  v-model="settings.videoPromptTemplate"
                  rows="4"
                  class="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm transition-all outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-800"
                  placeholder="输入视频生成的默认提示词模板..."
                ></textarea>
                <p class="text-xs text-slate-500 dark:text-slate-400">用于生成视频的提示词模板</p>
              </div>
            </div>
          </section>
          <section id="section-workspace" class="mb-12">
            <div class="mb-8">
              <h2 class="mb-1 text-2xl font-bold">工作空间配置</h2>
              <p class="text-sm text-slate-500 dark:text-slate-400">配置项目文件存储路径</p>
            </div>
            <div
              class="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <div class="flex flex-col gap-2">
                <label class="text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-300"
                  >项目根目录</label
                >
                <input
                  v-model="settings.basePath"
                  type="text"
                  class="h-11 rounded-lg border border-slate-200 bg-white px-4 text-sm transition-all outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-800"
                  placeholder="E:/Code/Git/code-skills"
                />
                <p class="text-xs text-slate-500 dark:text-slate-400">项目文件存储的根目录路径</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";
import {
  SearchOutlined,
  VisibilityOutlined,
  VisibilityOffOutlined,
  CheckCircleOutlined,
  ErrorOutlined,
  MovieOutlined,
  SettingsOutlined,
  ImageOutlined,
  VideocamOutlined,
  FolderOutlined,
  SaveOutlined,
  SyncOutlined,
} from "@vicons/material";
import { api } from "@/services/api/";

const settings = ref({
  baseUrl: "https://api.openai.com/v1",
  apiKey: "",
  basePath: "E:/Code/Git/code-skills",
  imageModel: "",
  imagePromptTemplate: "",
  videoPromptTemplate: "",
});
const showApiKey = ref(false);
const modelSearchQuery = ref(settings.value.imageModel);
const showModelDropdown = ref(false);
const models = ref<string[]>([]);
const isLoadingModels = ref(false);
const isSaving = ref(false);
const saveStatus = ref<"success" | "error" | null>(null);
const saveMessage = ref("");
const currentSection = ref("openai");
const scrollContainer = ref<HTMLElement | null>(null);

const filteredModels = computed(() => {
  if (!modelSearchQuery.value) return models.value;
  const query = modelSearchQuery.value.toLowerCase();
  return models.value.filter((model) => model.toLowerCase().includes(query));
});

async function loadSettings() {
  try {
    const data = await api.settings.getSettings();
    if (data) {
      settings.value = {
        baseUrl: data.openai?.baseUrl || "https://api.openai.com/v1",
        apiKey: data.openai?.apiKey || "",
        basePath: "E:/Code/Git/code-skills", // 本地配置，不从服务端获取
        imageModel: data.imageGeneration?.model || "",
        imagePromptTemplate: "", // 本地配置，不从服务端获取
        videoPromptTemplate: "", // 本地配置，不从服务端获取
      };
      modelSearchQuery.value = settings.value.imageModel;

      // 如果有 API Key，自动加载模型列表
      if (settings.value.apiKey) {
        await fetchModels();
      }
    }
  } catch (error) {
    console.error("Error loading settings:", error);
  }
}

async function fetchModels() {
  if (!settings.value.baseUrl || !settings.value.apiKey) return;
  isLoadingModels.value = true;
  try {
    const response = await fetch(`${settings.value.baseUrl}/models`, {
      headers: { Authorization: `Bearer ${settings.value.apiKey}` },
    });
    if (!response.ok) throw new Error("Failed to fetch models");
    const data = await response.json();
    models.value = data.data
      .map((model: any) => model.id)
      .filter((id: string) => id.includes("dall-e") || id.includes("image") || id.includes("vision"))
      .sort();
    if (models.value.length === 0) models.value = data.data.map((model: any) => model.id).sort();
  } catch (error) {
    console.error("Error fetching models:", error);
    models.value = [];
  } finally {
    isLoadingModels.value = false;
  }
}

function selectModel(model: string) {
  settings.value.imageModel = model;
  modelSearchQuery.value = model;
  showModelDropdown.value = false;
}

function filterModels() {
  showModelDropdown.value = true;
}

function scrollToSection(sectionId: string) {
  currentSection.value = sectionId;
  const element = document.getElementById(`section-${sectionId}`);
  const container = scrollContainer.value;

  if (element && container) {
    const elementTop = element.offsetTop;
    const containerTop = container.offsetTop;
    const offset = elementTop - containerTop - 20; // 20px padding from top

    container.scrollTo({
      top: offset,
      behavior: "smooth",
    });
  }
}

function handleClickOutside(event: MouseEvent) {
  const target = event.target as HTMLElement;
  if (!target.closest(".relative")) showModelDropdown.value = false;
}

onMounted(() => {
  document.addEventListener("click", handleClickOutside);
  loadSettings();
});

onUnmounted(() => {
  document.removeEventListener("click", handleClickOutside);
});

async function saveSettings() {
  isSaving.value = true;
  saveStatus.value = null;
  try {
    const payload = {
      openai: {
        baseUrl: settings.value.baseUrl,
        apiKey: settings.value.apiKey,
      },
      imageGeneration: {
        model: settings.value.imageModel,
        defaultSize: "1024x1024",
        defaultQuality: "standard",
      },
      videoGeneration: {
        defaultDuration: 5,
        defaultAspectRatio: "16:9",
      },
    };

    await api.settings.update(payload);

    saveStatus.value = "success";
    saveMessage.value = "设置已成功保存";
    setTimeout(() => {
      saveStatus.value = null;
      saveMessage.value = "";
    }, 3000);
  } catch (error: any) {
    console.error("Error saving settings:", error);
    saveStatus.value = "error";
    saveMessage.value = error.message || "保存失败，请重试";
    setTimeout(() => {
      saveStatus.value = null;
      saveMessage.value = "";
    }, 5000);
  } finally {
    isSaving.value = false;
  }
}
</script>

<style scoped></style>
