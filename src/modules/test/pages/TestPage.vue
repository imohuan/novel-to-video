<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from "vue";
import { useClipboard } from "@vueuse/core";
import {
  SearchOutlined,
  PlayArrowOutlined,
  RefreshOutlined,
  ContentCopyOutlined,
  ContentPasteOutlined,
  ListOutlined,
  InventoryOutlined,
  ShowChartOutlined,
  DashboardOutlined,
  FlashOnOutlined,
} from "@vicons/material";
import type { ApiEndpoint, ApiResponse, RequestParams, RequestBody } from "../types";
import { API_ENDPOINTS } from "../config/endpoints";
import { API_BASE_URL } from "../config/api.config";

// 状态
const searchQuery = ref("");
const currentAPI = ref<ApiEndpoint | null>(null);
const serverStatus = ref<"online" | "offline">("online");
const loading = ref(false);
const response = ref<ApiResponse | null>(null);
const requestParams = ref<RequestParams>({});
const requestBody = ref<RequestBody>({});
const uploadFiles = ref<Record<string, File | File[] | undefined>>({});

// Clipboard
const { copy } = useClipboard();

// 计算属性
const groupedEndpoints = computed(() => {
  const q = searchQuery.value.toLowerCase();
  const filtered = API_ENDPOINTS.filter((a) => a.name.includes(q) || a.path.includes(q));
  return filtered.reduce(
    (acc, a) => {
      (acc[a.group] = acc[a.group] || []).push(a);
      return acc;
    },
    {} as Record<string, ApiEndpoint[]>,
  );
});

// 方法
const selectAPI = (api: ApiEndpoint) => {
  currentAPI.value = api;
  response.value = null;
  requestParams.value = {};
  requestBody.value = {};
  uploadFiles.value = {};

  if (api.params) {
    api.params.forEach((p) => (requestParams.value[p.name] = ""));
  }
  if (api.sampleData) {
    requestBody.value = JSON.parse(JSON.stringify(api.sampleData));
  }
};

const handleFileChange = (key: string, event: Event, multiple = false) => {
  const target = event.target as HTMLInputElement;
  if (target.files) {
    if (multiple) {
      uploadFiles.value[key] = Array.from(target.files);
    } else {
      uploadFiles.value[key] = target.files[0] || undefined;
    }
  }
};

const getMethodStyle = (method: string, isFill = false) => {
  const styles: Record<string, string> = {
    GET: isFill ? "bg-sky-500 text-white" : "text-sky-600 bg-sky-50 border-sky-100",
    POST: isFill ? "bg-emerald-500 text-white" : "text-emerald-600 bg-emerald-50 border-emerald-100",
    PUT: isFill ? "bg-amber-500 text-white" : "text-amber-600 bg-amber-50 border-amber-100",
    DELETE: isFill ? "bg-rose-500 text-white" : "text-rose-600 bg-rose-50 border-rose-100",
  };
  return styles[method] || "bg-slate-100 text-slate-600";
};

const refreshStatus = async () => {
  serverStatus.value = "offline";
  try {
    const res = await fetch(`${API_BASE_URL}/health`, { method: "GET" });
    serverStatus.value = res.ok ? "online" : "offline";
  } catch {
    serverStatus.value = "offline";
  }
};

const sendRequest = async () => {
  if (!currentAPI.value) return;

  loading.value = true;
  response.value = null;
  const start = Date.now();

  try {
    let url = `${API_BASE_URL}${currentAPI.value.path}`;

    // 替换路径参数
    if (currentAPI.value.params) {
      currentAPI.value.params.forEach((param) => {
        url = url.replace(`:${param.name}`, requestParams.value[param.name] || "");
      });
    }

    const options: RequestInit = {
      method: currentAPI.value.method,
    };

    // 检查是否有文件上传
    const hasFiles = Object.keys(uploadFiles.value).length > 0;

    if (currentAPI.value.body && ["POST", "PUT"].includes(currentAPI.value.method)) {
      if (hasFiles) {
        // 使用 FormData 处理文件上传
        const formData = new FormData();

        Object.entries(uploadFiles.value).forEach(([key, value]) => {
          if (Array.isArray(value)) {
            value.forEach((file) => formData.append(key, file));
          } else if (value) {
            formData.append(key, value);
          }
        });

        // 添加其他非文件字段
        Object.entries(requestBody.value).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== "") {
            formData.append(key, String(value));
          }
        });

        options.body = formData;
      } else {
        // 普通 JSON 请求
        options.headers = { "Content-Type": "application/json" };
        let bodyData = { ...requestBody.value };

        // 特殊处理：将扁平的settings数据转换为嵌套结构
        if (currentAPI.value.id === "updateSettings") {
          bodyData = {
            openai: {
              baseUrl: requestBody.value.openaiBaseUrl,
              apiKey: requestBody.value.openaiApiKey,
            },
            imageGeneration: {
              model: requestBody.value.imageModel,
              defaultSize: requestBody.value.imageSize,
              defaultQuality: requestBody.value.imageQuality,
            },
            videoGeneration: {
              defaultDuration: parseInt(requestBody.value.videoDuration) || 5,
              defaultAspectRatio: requestBody.value.videoAspectRatio,
            },
          };
        }

        options.body = JSON.stringify(bodyData);
      }
    }

    const res = await fetch(url, options);
    const data = await res.json();

    response.value = {
      ok: res.ok,
      status: res.status,
      statusText: res.statusText,
      time: Date.now() - start,
      data: JSON.stringify(data, null, 2),
    };

    await nextTick();
    document.getElementById("response-panel")?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  } catch (error: any) {
    response.value = {
      ok: false,
      status: 0,
      statusText: "Network Error",
      time: Date.now() - start,
      data: JSON.stringify({ error: error.message }, null, 2),
    };
  } finally {
    loading.value = false;
  }
};

const copyPath = () => {
  if (currentAPI.value) {
    copy(`${API_BASE_URL}${currentAPI.value.path}`);
  }
};

const copyResponse = () => {
  if (response.value) {
    copy(response.value.data);
  }
};

const resetBody = () => {
  if (currentAPI.value?.sampleData) {
    requestBody.value = JSON.parse(JSON.stringify(currentAPI.value.sampleData));
  }
  uploadFiles.value = {};
};

// 生命周期
onMounted(() => {
  refreshStatus();
});
</script>

<template>
  <div class="flex h-screen flex-col overflow-hidden">
    <!-- 顶部导航 -->
    <header
      class="z-30 flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white/80 px-6 backdrop-blur-md"
    >
      <div class="flex items-center gap-3">
        <div class="flex size-8 items-center justify-center rounded-lg bg-indigo-600 shadow-md shadow-indigo-500/20">
          <FlashOnOutlined class="size-4 text-white" />
        </div>
        <h1 class="text-sm font-bold tracking-tight text-slate-800">
          API 控制台
          <span class="ml-1 font-normal text-slate-400">v2.5</span>
        </h1>
      </div>

      <div class="flex items-center gap-4">
        <div
          :class="[
            'flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-bold transition-colors',
            serverStatus === 'online'
              ? 'border-emerald-100 bg-emerald-50 text-emerald-600'
              : 'border-rose-100 bg-rose-50 text-rose-600',
          ]"
        >
          <span
            class="size-1.5 rounded-full"
            :class="serverStatus === 'online' ? 'animate-pulse bg-emerald-500' : 'bg-rose-500'"
          ></span>
          {{ serverStatus === "online" ? "服务已连接" : "服务离线" }}
        </div>
        <button @click="refreshStatus" class="p-2 text-slate-400 transition-all hover:text-indigo-600">
          <RefreshOutlined class="size-4" />
        </button>
      </div>
    </header>

    <main class="flex flex-1 overflow-hidden">
      <!-- 侧边栏 -->
      <aside class="flex w-72 shrink-0 flex-col border-r border-slate-200 bg-white">
        <div class="p-4">
          <div class="group relative">
            <SearchOutlined
              class="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-indigo-500"
            />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="搜索接口..."
              class="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-4 pl-9 text-xs transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 focus:outline-none"
            />
          </div>
        </div>

        <div class="hide-scrollbar flex-1 overflow-y-auto px-2 pb-4">
          <div v-for="(apis, group) in groupedEndpoints" :key="group" class="mb-4">
            <h3 class="mb-1 px-3 text-[10px] font-bold tracking-widest text-slate-400 uppercase">
              {{ group }}
            </h3>
            <div class="space-y-0.5">
              <button
                v-for="api in apis"
                :key="api.id"
                @click="selectAPI(api)"
                :class="[
                  'group flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left transition-all',
                  currentAPI?.id === api.id
                    ? 'bg-indigo-50 text-indigo-700 shadow-sm'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900',
                ]"
              >
                <span
                  :class="[
                    'min-w-9 rounded border px-1 py-0.5 text-center text-[9px] font-bold',
                    getMethodStyle(api.method),
                  ]"
                >
                  {{ api.method }}
                </span>
                <span class="truncate text-[12px] font-medium">{{ api.name }}</span>
              </button>
            </div>
          </div>
        </div>
      </aside>

      <!-- 主工作区 -->
      <section class="relative flex flex-1 flex-col overflow-hidden bg-slate-50/30">
        <div class="flex-1 overflow-y-auto p-6 lg:p-10">
          <div v-if="!currentAPI" class="flex h-full flex-col items-center justify-center text-slate-300">
            <DashboardOutlined class="mb-4 size-12 opacity-20" />
            <p class="text-sm">请从左侧选择一个接口开始</p>
          </div>

          <div v-else class="mx-auto max-w-4xl space-y-8">
            <!-- 头部 -->
            <div class="space-y-4">
              <div>
                <h2 class="text-2xl font-bold text-slate-800">
                  {{ currentAPI.name }}
                </h2>
                <p class="mt-1 text-sm text-slate-500">
                  {{ currentAPI.description }}
                </p>
              </div>
              <div class="flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
                <div
                  :class="[
                    'rounded-lg px-3 py-1.5 text-[10px] font-bold uppercase',
                    getMethodStyle(currentAPI.method, true),
                  ]"
                >
                  {{ currentAPI.method }}
                </div>
                <div class="flex-1 truncate px-3 font-mono text-xs text-slate-600">
                  <span class="text-slate-300">{{ API_BASE_URL }}</span
                  >{{ currentAPI.path }}
                </div>
                <button @click="copyPath" class="p-2 text-slate-400 hover:text-slate-600">
                  <ContentCopyOutlined class="size-4" />
                </button>
              </div>
            </div>

            <!-- 参数配置 -->
            <div class="space-y-6">
              <!-- URL 参数 -->
              <div v-if="currentAPI.params?.length" class="space-y-3">
                <h4 class="flex items-center gap-2 text-[11px] font-bold text-slate-400 uppercase">
                  <ListOutlined class="size-3" /> 路径参数 (Params)
                </h4>
                <div class="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div
                    v-for="param in currentAPI.params"
                    :key="param.name"
                    class="rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <div class="mb-2 flex justify-between">
                      <label class="text-[10px] font-bold text-slate-400 uppercase">{{ param.label }}</label>
                      <span class="font-mono text-[9px] text-slate-300">:{{ param.name }}</span>
                    </div>
                    <input
                      v-model="requestParams[param.name]"
                      type="text"
                      class="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs transition-all placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/10 focus:outline-none"
                      placeholder="输入参数值..."
                    />
                  </div>
                </div>
              </div>

              <!-- Body 参数 -->
              <div v-if="currentAPI.body" class="space-y-3">
                <div class="flex justify-between">
                  <h4 class="flex items-center gap-2 text-[11px] font-bold text-slate-400 uppercase">
                    <InventoryOutlined class="size-3" /> 请求数据 (Body)
                  </h4>
                  <button @click="resetBody" class="text-[10px] font-bold text-indigo-600 hover:underline">
                    重置示例
                  </button>
                </div>
                <div class="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <div v-for="(config, key) in currentAPI.body" :key="key" class="p-4">
                    <label class="mb-2 block text-[10px] font-bold text-slate-400 uppercase"
                      >{{ config.label }} ({{ key }})</label
                    >

                    <!-- 文件上传 - 单个文件 -->
                    <div v-if="config.type === 'file'" class="space-y-2">
                      <input
                        type="file"
                        @change="(e) => handleFileChange(key, e, false)"
                        class="w-full rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs transition-all file:mr-4 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-indigo-600 hover:file:bg-indigo-100 focus:border-indigo-500 focus:bg-white focus:ring-0"
                      />
                      <p v-if="uploadFiles[key]" class="text-[10px] text-slate-500">
                        已选择: {{ (uploadFiles[key] as File).name }}
                      </p>
                    </div>

                    <!-- 文件上传 - 多个文件 -->
                    <div v-else-if="config.type === 'files'" class="space-y-2">
                      <input
                        type="file"
                        multiple
                        @change="(e) => handleFileChange(key, e, true)"
                        class="w-full rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs transition-all file:mr-4 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-indigo-600 hover:file:bg-indigo-100 focus:border-indigo-500 focus:bg-white focus:ring-0"
                      />
                      <div v-if="uploadFiles[key] && Array.isArray(uploadFiles[key])" class="space-y-1">
                        <p class="text-[10px] font-semibold text-slate-500">
                          已选择 {{ (uploadFiles[key] as File[]).length }} 个文件:
                        </p>
                        <ul class="list-inside list-disc space-y-0.5 text-[10px] text-slate-400">
                          <li v-for="(file, idx) in uploadFiles[key] as File[]" :key="idx">{{ file.name }}</li>
                        </ul>
                      </div>
                    </div>

                    <!-- 文本域 -->
                    <textarea
                      v-else-if="config.type === 'textarea'"
                      v-model="requestBody[key]"
                      rows="3"
                      class="w-full rounded-lg border border-slate-100 bg-slate-50 p-3 font-mono text-xs transition-all focus:border-indigo-500 focus:bg-white focus:ring-0"
                    ></textarea>

                    <!-- 普通输入框 -->
                    <input
                      v-else
                      v-model="requestBody[key]"
                      :type="config.type"
                      class="w-full rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs transition-all focus:border-indigo-500 focus:bg-white focus:ring-0"
                    />
                  </div>
                </div>
              </div>
            </div>

            <!-- 响应结果 -->
            <div v-if="response" id="response-panel" class="animate-in fade-in space-y-3 pb-24 duration-300">
              <h4 class="flex items-center gap-2 text-[11px] font-bold text-slate-400 uppercase">
                <ShowChartOutlined class="size-3" /> 响应结果 (Response)
              </h4>
              <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
                <div class="flex items-center justify-between border-b border-slate-100 bg-slate-50/50 px-5 py-3">
                  <div class="flex items-center gap-3">
                    <span
                      :class="[
                        'rounded px-2 py-0.5 text-[10px] font-bold',
                        response.ok ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700',
                      ]"
                    >
                      {{ response.status }} {{ response.statusText }}
                    </span>
                    <span class="font-mono text-[10px] text-slate-400">{{ response.time }}ms</span>
                  </div>
                  <button
                    @click="copyResponse"
                    class="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 transition-colors hover:text-indigo-600"
                  >
                    <ContentPasteOutlined class="size-3" /> 复制 JSON
                  </button>
                </div>
                <div class="overflow-x-auto bg-[#FAFAFA] p-5">
                  <pre class="font-mono text-[12px] leading-relaxed text-slate-700 select-text">{{
                    response.data
                  }}</pre>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 发送按钮浮动手柄 -->
        <div v-if="currentAPI" class="absolute bottom-6 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-6">
          <button
            @click="sendRequest"
            :disabled="loading"
            class="flex w-full items-center justify-center gap-3 rounded-2xl bg-slate-900 py-3.5 font-bold text-white shadow-xl transition-all hover:bg-slate-800 active:scale-[0.98] disabled:opacity-50"
          >
            <PlayArrowOutlined v-if="!loading" class="size-4 fill-current" />
            <span v-else class="size-4 animate-spin">⟳</span>
            <span class="text-sm tracking-wide">{{ loading ? "正在请求..." : "发送请求" }}</span>
          </button>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
.hide-scrollbar::-webkit-scrollbar {
  display: none;
}

.hide-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
