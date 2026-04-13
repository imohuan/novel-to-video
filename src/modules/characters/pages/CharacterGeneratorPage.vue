<template>
  <div class="custom-scrollbar min-h-screen flex-1 overflow-y-auto bg-[#f8fafc] dark:bg-slate-900">
    <!-- Header Section -->
    <div class="mx-auto max-w-7xl px-4 py-10">
      <!-- Header with Tabs -->
      <div class="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h1 class="flex items-center text-3xl font-bold text-slate-900 dark:text-white">
            <button
              class="mr-3 flex size-8 shrink-0 items-center justify-center transition-colors hover:text-[#1313ec]"
              @click="router.push({ name: 'Characters' })"
              title="返回角色列表"
            >
              <svg class="size-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            创建新角色
          </h1>
          <p class="mt-1 text-slate-500 dark:text-slate-400">定义您的故事核心人物的所有细节</p>
        </div>
        <div class="flex flex-col items-stretch gap-3 lg:flex-row lg:items-center">
          <!-- Tab Navigation -->
          <div class="flex space-x-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            <button
              v-for="tab in tabs"
              :key="tab.id"
              @click="activeTab = tab.id"
              :class="[
                'flex-1 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap transition-all',
                activeTab === tab.id
                  ? 'bg-white text-[#1313ec] shadow-sm dark:bg-slate-900'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white',
              ]"
            >
              <component :is="tab.icon" class="mr-1.5 inline size-4" />
              {{ tab.label }}
            </button>
          </div>
          <!-- Action Buttons -->
          <div class="flex items-center space-x-3">
            <button
              class="rounded-lg border border-slate-200 bg-white px-6 py-2.5 font-semibold transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
              @click="handleGoBack"
            >
              取消
            </button>
            <button
              class="flex items-center rounded-lg bg-[#1313ec] px-6 py-2.5 font-semibold text-white shadow-lg shadow-[#1313ec]/20 transition-all hover:opacity-90"
              @click="saveCharacter"
              :disabled="saving"
            >
              <SaveOutlined class="mr-2 size-5" />
              {{ saving ? "保存中..." : "保存角色" }}
            </button>
          </div>
        </div>
      </div>

      <div v-if="loading" class="flex items-center justify-center py-20">
        <div class="text-center">
          <div
            class="mx-auto mb-4 size-12 animate-spin rounded-full border-4 border-[#1313ec] border-t-transparent"
          ></div>
          <p class="font-medium text-slate-500">加载中...</p>
        </div>
      </div>

      <!-- Main Content -->
      <div v-else>
        <!-- Tab Content -->
        <div class="min-h-150">
          <!-- 人物基本信息 Tab -->
          <div v-show="activeTab === 'basic'">
            <div
              class="space-y-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <label class="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300" for="char-name">
                  角色名称
                </label>
                <input
                  id="char-name"
                  v-model="localCharacter.name"
                  type="text"
                  placeholder="例如：亚瑟·潘德拉贡"
                  class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-[#1313ec] dark:border-slate-700 dark:bg-slate-800/50 dark:text-white"
                  @input="markAsModified"
                />
              </div>

              <div>
                <label class="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300" for="char-desc">
                  外貌描写
                </label>
                <textarea
                  id="char-desc"
                  v-model="localCharacter.description"
                  placeholder="描述角色的身高、穿着、特殊印记等..."
                  rows="3"
                  class="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-[#1313ec] dark:border-slate-700 dark:bg-slate-800/50 dark:text-white"
                  @input="markAsModified"
                ></textarea>
              </div>

              <div>
                <label class="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300" for="char-prompt">
                  角色背景 (性格、生平、核心冲突等)
                </label>
                <textarea
                  id="char-prompt"
                  v-model="localCharacter.prompt"
                  placeholder="深入探讨这个角色的灵魂。他们的过去是什么？是什么驱动着他们？"
                  rows="6"
                  class="custom-scrollbar w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-[#1313ec] dark:border-slate-700 dark:bg-slate-800/50 dark:text-white"
                  @input="markAsModified"
                ></textarea>
              </div>
            </div>
          </div>

          <!-- 角色资源 Tab -->
          <div v-show="activeTab === 'resources'">
            <div
              class="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div class="mb-6 flex items-center justify-between">
                <div class="flex items-center">
                  <FaceOutlined class="mr-2 size-6 text-[#1313ec]" />
                  <h3 class="text-lg font-bold text-slate-900 dark:text-white">角色资源管理</h3>
                </div>
                <div class="flex items-center gap-3">
                  <button
                    class="flex items-center space-x-1 rounded-lg bg-[#1313ec]/10 px-4 py-2 text-sm font-bold text-[#1313ec] transition-colors hover:bg-[#1313ec]/20"
                    @click="triggerResourceUpload"
                  >
                    <AddOutlined class="size-5" />
                    <span>添加资源</span>
                  </button>
                  <button
                    class="flex items-center space-x-1 rounded-lg border border-[#1313ec] px-4 py-2 text-sm font-bold text-[#1313ec] transition-colors hover:bg-[#1313ec]/10"
                    @click="openResourceLibrary"
                  >
                    <FolderOpenOutlined class="size-5" />
                    <span>素材库</span>
                  </button>
                </div>
              </div>

              <!-- Resource List -->
              <ResourceGrid
                v-if="localCharacter.resources && localCharacter.resources.length > 0"
                :resources="localCharacter.resources"
                view-mode="grid"
                grid-cols="grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
                :url-resolver="resolveStaticUrl"
                :clickable="false"
              >
                <!-- 删除按钮 -->
                <template #top-actions="{ resource }">
                  <button
                    class="absolute top-2 right-2 z-10 flex size-8 items-center justify-center rounded-full bg-red-500 text-white opacity-0 transition-opacity group-hover/card:opacity-100"
                    @click.stop="deleteResource(resource.id)"
                  >
                    <DeleteOutlined class="size-5" />
                  </button>
                </template>
              </ResourceGrid>

              <!-- Empty State -->
              <div v-else class="flex flex-col items-center justify-center py-8 text-slate-400">
                <PersonAddAlt1Outlined class="mb-2 size-10" />
                <p class="text-sm">暂无角色资源，点击右上方添加</p>
              </div>

              <!-- Info Box -->
              <div
                class="mt-6 flex items-start rounded-xl border border-blue-100 bg-blue-50 p-4 dark:border-blue-900/30 dark:bg-blue-900/20"
              >
                <InfoOutlined class="mt-0.5 mr-3 size-5 text-blue-500" />
                <p class="text-xs leading-relaxed text-blue-700 dark:text-blue-300">
                  支持上传或从素材库中选择图片和视频作为角色参考资源，帮助 AI 更好地理解角色的外貌特征和动作风格。
                </p>
              </div>
            </div>
          </div>

          <!-- 音频资源 Tab -->
          <div v-show="activeTab === 'audio'">
            <div
              class="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div class="mb-6 flex items-center justify-between">
                <div class="flex items-center">
                  <GraphicEqOutlined class="mr-2 size-6 text-[#1313ec]" />
                  <h3 class="text-lg font-bold text-slate-900 dark:text-white">声音数据管理</h3>
                </div>
                <div class="flex items-center gap-3">
                  <button
                    class="flex items-center space-x-1 rounded-lg bg-[#1313ec]/10 px-4 py-2 text-sm font-bold text-[#1313ec] transition-colors hover:bg-[#1313ec]/20"
                    @click="addVoiceData"
                  >
                    <AddOutlined class="size-5" />
                    <span>添加音频</span>
                  </button>
                  <button
                    class="flex items-center space-x-1 rounded-lg border border-[#1313ec] px-4 py-2 text-sm font-bold text-[#1313ec] transition-colors hover:bg-[#1313ec]/10"
                    @click="openAudioLibrary"
                  >
                    <FolderOpenOutlined class="size-5" />
                    <span>素材库</span>
                  </button>
                </div>
              </div>

              <!-- Voice Data List -->
              <div v-if="localCharacter.audioData && localCharacter.audioData.length > 0" class="space-y-3">
                <div
                  v-for="voice in localCharacter.audioData"
                  :key="voice.id"
                  class="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <div class="flex min-w-0 flex-1 items-center space-x-4">
                    <button
                      class="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#1313ec] text-white transition-transform hover:scale-105"
                      @click="playAudio(voice.id)"
                    >
                      <PlayArrowOutlined v-if="!playingAudioId || playingAudioId !== voice.id" class="size-6" />
                      <PauseOutlined v-else class="size-6" />
                    </button>
                    <div class="min-w-0 flex-1">
                      <!-- 编辑模式 -->
                      <div v-if="editingAudioId === voice.id" class="flex items-center space-x-2">
                        <input
                          v-model="editingAudioName"
                          type="text"
                          class="flex-1 rounded-lg border border-[#1313ec] bg-white px-3 py-1 text-sm font-semibold text-slate-900 outline-none dark:bg-slate-700 dark:text-white"
                          @keyup.enter="saveAudioEdit(voice.id)"
                          @keyup.esc="cancelAudioEdit"
                          ref="audioNameInput"
                        />
                        <button
                          class="rounded-lg bg-[#1313ec] px-3 py-1 text-xs font-medium text-white hover:opacity-90"
                          @click="saveAudioEdit(voice.id)"
                        >
                          保存
                        </button>
                        <button
                          class="rounded-lg bg-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-300 dark:bg-slate-600 dark:text-slate-200"
                          @click="cancelAudioEdit"
                        >
                          取消
                        </button>
                      </div>
                      <!-- 显示模式 -->
                      <div v-else>
                        <p class="truncate text-sm font-semibold text-slate-900 dark:text-white">{{ voice.name }}</p>
                        <p class="text-xs text-slate-500 dark:text-slate-400">
                          {{ voice.duration }} • {{ voice.quality }}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div class="flex shrink-0 items-center space-x-2">
                    <button
                      class="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-200 dark:hover:bg-slate-700"
                      @click="editAudio(voice.id)"
                    >
                      <EditOutlined class="size-5" />
                    </button>
                    <button
                      class="rounded-lg p-2 text-red-500 transition-colors hover:bg-red-50 dark:hover:bg-red-900/20"
                      @click="deleteAudio(voice.id)"
                    >
                      <DeleteOutlined class="size-5" />
                    </button>
                  </div>
                </div>
              </div>

              <!-- Empty State -->
              <div v-else class="flex flex-col items-center justify-center py-8 text-slate-400">
                <MicNoneOutlined class="mb-2 size-10" />
                <p class="text-sm">暂无音频数据，点击右上方添加</p>
              </div>

              <!-- Info Box -->
              <div
                class="mt-6 flex items-start rounded-xl border border-blue-100 bg-blue-50 p-4 dark:border-blue-900/30 dark:bg-blue-900/20"
              >
                <InfoOutlined class="mt-0.5 mr-3 size-5 text-blue-500" />
                <p class="text-xs leading-relaxed text-blue-700 dark:text-blue-300">
                  添加角色的音频片段可以帮助 AI 在生成旁白或对话录音时，更好地模拟该角色的语气、音色和情感。建议上传
                  10-20 秒的高质量干声采样。
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Unsaved Changes Dialog -->
    <Teleport to="body">
      <Transition name="fade">
        <div
          v-if="showUnsavedDialog"
          class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          @click.self="showUnsavedDialog = false"
        >
          <div class="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-slate-900">
            <h3 class="mb-4 text-lg font-semibold text-slate-900 dark:text-white">未保存的更改</h3>
            <p class="mb-6 text-sm text-slate-600 dark:text-slate-400">您有未保存的更改，是否要保存后再离开？</p>
            <div class="flex gap-3">
              <button
                class="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                @click="discardAndGoBack"
              >
                不保存
              </button>
              <button
                class="flex-1 rounded-lg bg-[#1313ec] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0f0fbd]"
                @click="saveAndGoBack"
              >
                保存并离开
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Audio Library Modal -->
    <AssetLibraryModal
      v-model:visible="showAudioLibrary"
      :selected-ids="[]"
      asset-type="audio"
      @confirm="handleAudioLibraryConfirm"
    />

    <!-- Resource Library Modal -->
    <AssetLibraryModal
      v-model:visible="showResourceLibrary"
      :selected-ids="[]"
      asset-type="image,video"
      title="图片/视频素材库"
      @confirm="handleResourceLibraryConfirm"
    />

    <!-- Hidden File Inputs -->
    <input
      ref="resourceFileInput"
      type="file"
      class="hidden"
      accept="image/*,video/*"
      multiple
      @change="handleResourceUpload"
    />
    <input ref="audioFileInput" type="file" class="hidden" accept="audio/*" multiple @change="handleAudioUpload" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import type { Character, CharacterResource, CharacterAudio } from "@/types";
import { api } from "@/services/api/";
import { uploadService } from "@/services/api/upload.service";
import { resolveStaticUrl } from "@/config";
import { useToast } from "@/composables/useToast";
import ResourceGrid from "@/components/ResourceGrid.vue";
import AssetLibraryModal from "../components/AssetLibraryModal.vue";
import {
  SaveOutlined,
  FaceOutlined,
  PersonAddAlt1Outlined,
  GraphicEqOutlined,
  AddOutlined,
  PlayArrowOutlined,
  PauseOutlined,
  EditOutlined,
  DeleteOutlined,
  MicNoneOutlined,
  InfoOutlined,
  FolderOpenOutlined,
  PersonOutlined,
} from "@vicons/material";

const { warning, success, error } = useToast();
const router = useRouter();
const route = useRoute();

// Tab configuration
const tabs = [
  { id: "basic", label: "人物基本信息", icon: PersonOutlined },
  { id: "resources", label: "角色资源", icon: FaceOutlined },
  { id: "audio", label: "音频资源", icon: GraphicEqOutlined },
];

const activeTab = ref("basic");

const localCharacter = reactive<Character>({
  id: "",
  name: "",
  description: "",
  imageUrl: "",
  prompt: "",
  resources: [],
  audioData: [],
  createdAt: "",
  updatedAt: "",
});

const originalCharacter = ref<Character | null>(null);
const loading = ref(true);
const saving = ref(false);
const isModified = ref(false);
const showUnsavedDialog = ref(false);
const showAudioLibrary = ref(false);
const showResourceLibrary = ref(false);
const resourceFileInput = ref<HTMLInputElement | null>(null);
const audioFileInput = ref<HTMLInputElement | null>(null);
const playingAudioId = ref<string | null>(null);
const currentAudio = ref<HTMLAudioElement | null>(null);
const editingAudioId = ref<string | null>(null);
const editingAudioName = ref<string>("");
const audioNameInput = ref<HTMLInputElement | null>(null);

onMounted(async () => {
  const characterId = route.params.id as string;
  if (characterId) {
    try {
      const character = await api.character.getById(characterId);
      Object.assign(localCharacter, character);
      // 确保数组字段存在
      if (!localCharacter.resources) localCharacter.resources = [];
      if (!localCharacter.audioData) localCharacter.audioData = [];
      originalCharacter.value = JSON.parse(JSON.stringify(character));
    } catch (err) {
      console.error("Failed to load character:", err);
      error("加载角色失败");
      router.push({ name: "Characters" });
    } finally {
      loading.value = false;
    }
  } else {
    loading.value = false;
  }
});

onUnmounted(() => {
  // 清理音频播放
  if (currentAudio.value) {
    currentAudio.value.pause();
    currentAudio.value = null;
  }
});

function markAsModified() {
  isModified.value = true;
}

async function saveCharacter() {
  if (!localCharacter.name) {
    warning("请输入角色名称");
    return;
  }

  saving.value = true;
  try {
    await api.character.update(localCharacter.id, {
      name: localCharacter.name,
      description: localCharacter.description,
      imageUrl: localCharacter.imageUrl,
      prompt: localCharacter.prompt,
      resources: localCharacter.resources,
      audioData: localCharacter.audioData,
    });
    success("角色已保存");
    isModified.value = false;
    originalCharacter.value = JSON.parse(JSON.stringify(localCharacter));
  } catch (err) {
    console.error("Failed to save character:", err);
    error("保存失败，请重试");
  } finally {
    saving.value = false;
  }
}

function handleGoBack() {
  if (isModified.value) {
    showUnsavedDialog.value = true;
  } else {
    router.push({ name: "Characters" });
  }
}

function discardAndGoBack() {
  showUnsavedDialog.value = false;
  isModified.value = false;
  router.push({ name: "Characters" });
}

async function saveAndGoBack() {
  await saveCharacter();
  showUnsavedDialog.value = false;
  router.push({ name: "Characters" });
}

// ========== 资源管理 ==========

function triggerResourceUpload() {
  resourceFileInput.value?.click();
}

async function handleResourceUpload(event: Event) {
  const target = event.target as HTMLInputElement;
  const files = target.files;
  if (!files || files.length === 0) return;

  try {
    for (const file of Array.from(files)) {
      // 上传文件
      const formData = new FormData();
      formData.append("file", file);
      const uploadResult = await uploadService.uploadFile(formData);

      // 确定资源类型
      const type = file.type.startsWith("image/") ? "image" : file.type.startsWith("video/") ? "video" : "audio";

      // 创建资源对象 - 只保存相对路径
      const resource: CharacterResource = {
        id: uploadResult.id,
        type: type as "image" | "video" | "audio",
        url: uploadResult.url, // 直接保存相对路径，不使用 resolveStaticUrl
        name: uploadResult.originalName,
        size: uploadResult.size,
        createdAt: new Date().toISOString(),
      };

      // 添加到资源列表（根据 id 去重）
      if (!localCharacter.resources) {
        localCharacter.resources = [];
      }

      // 检查是否已存在相同 id 的资源
      const existingIndex = localCharacter.resources.findIndex((r) => r.id === resource.id);
      if (existingIndex === -1) {
        localCharacter.resources.push(resource);
      }
    }

    markAsModified();
    success(`成功上传 ${files.length} 个资源`);
  } catch (err) {
    console.error("Failed to upload resources:", err);
    error("上传失败，请重试");
  } finally {
    // 清空input
    if (target) target.value = "";
  }
}

function openResourceLibrary() {
  showResourceLibrary.value = true;
}

async function handleResourceLibraryConfirm(selectedIds: string[]) {
  try {
    // 从素材 API 获取选中的资源详情
    const selectedAssets = await Promise.all(selectedIds.map((id) => api.asset.getById(id)));

    // 转换为 CharacterResource 格式并合并到当前角色的资源列表（去重）
    if (!localCharacter.resources) {
      localCharacter.resources = [];
    }

    selectedAssets.forEach((asset) => {
      const existingIndex = localCharacter.resources!.findIndex((r) => r.id === asset.id);
      if (existingIndex === -1) {
        // 转换 Asset 为 CharacterResource
        const resource: CharacterResource = {
          id: asset.id,
          type: asset.type as "image" | "video" | "audio",
          url: asset.url,
          name: asset.name,
          size: asset.size,
          createdAt: asset.createdAt,
        };
        localCharacter.resources!.push(resource);
      }
    });

    markAsModified();
    success(`已添加 ${selectedAssets.length} 个资源`);
  } catch (err) {
    console.error("Failed to add resources from library:", err);
    error("添加资源失败");
  }
}

function deleteResource(resourceId: string) {
  if (!localCharacter.resources) return;
  localCharacter.resources = localCharacter.resources.filter((r) => r.id !== resourceId);
  markAsModified();
  success("资源已删除");
}

// ========== 音频管理 ==========

function addVoiceData() {
  audioFileInput.value?.click();
}

async function handleAudioUpload(event: Event) {
  const target = event.target as HTMLInputElement;
  const files = target.files;
  if (!files || files.length === 0) return;

  try {
    for (const file of Array.from(files)) {
      // 上传音频文件
      const formData = new FormData();
      formData.append("file", file);
      const uploadResult = await uploadService.uploadFile(formData);

      // 计算音频时长
      const duration = await getAudioDuration(file);

      // 创建音频对象 - 只保存相对路径
      const audio: CharacterAudio = {
        id: uploadResult.id,
        name: uploadResult.originalName,
        url: uploadResult.url, // 直接保存相对路径，不使用 resolveStaticUrl
        duration: formatDuration(duration),
        quality: "高质量",
        size: uploadResult.size,
        createdAt: new Date().toISOString(),
      };

      // 添加到音频列表（根据 id 去重）
      if (!localCharacter.audioData) {
        localCharacter.audioData = [];
      }

      // 检查是否已存在相同 id 的音频
      const existingIndex = localCharacter.audioData.findIndex((a) => a.id === audio.id);
      if (existingIndex === -1) {
        localCharacter.audioData.push(audio);
      }
    }

    markAsModified();
    success(`成功上传 ${files.length} 个音频`);
  } catch (err) {
    console.error("Failed to upload audio:", err);
    error("上传失败，请重试");
  } finally {
    // 清空input
    if (target) target.value = "";
  }
}

// 获取音频时长
function getAudioDuration(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const audio = new Audio();
    audio.preload = "metadata";

    audio.onloadedmetadata = () => {
      window.URL.revokeObjectURL(audio.src);
      resolve(audio.duration);
    };

    audio.onerror = () => {
      window.URL.revokeObjectURL(audio.src);
      reject(new Error("Failed to load audio metadata"));
    };

    audio.src = window.URL.createObjectURL(file);
  });
}

// 格式化时长（秒 -> MM:SS）
function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function playAudio(audioId: string) {
  const audio = localCharacter.audioData?.find((a) => a.id === audioId);
  if (!audio) return;

  // 如果正在播放同一个音频，则暂停
  if (playingAudioId.value === audioId && currentAudio.value) {
    currentAudio.value.pause();
    playingAudioId.value = null;
    currentAudio.value = null;
    return;
  }

  // 停止之前的音频
  if (currentAudio.value) {
    currentAudio.value.pause();
  }

  // 播放新音频 - 使用 resolveStaticUrl 转换为完整 URL
  const audioElement = new Audio(resolveStaticUrl(audio.url));
  audioElement.play();
  playingAudioId.value = audioId;
  currentAudio.value = audioElement;

  // 监听播放结束
  audioElement.onended = () => {
    playingAudioId.value = null;
    currentAudio.value = null;
  };
}

function editAudio(audioId: string) {
  const audio = localCharacter.audioData?.find((a) => a.id === audioId);
  if (!audio) return;

  editingAudioId.value = audioId;
  editingAudioName.value = audio.name;

  // 使用 nextTick 确保 DOM 更新后再聚焦
  setTimeout(() => {
    audioNameInput.value?.focus();
    audioNameInput.value?.select();
  }, 0);
}

function saveAudioEdit(audioId: string) {
  const audio = localCharacter.audioData?.find((a) => a.id === audioId);
  if (!audio) return;

  const trimmedName = editingAudioName.value.trim();
  if (trimmedName && trimmedName !== audio.name) {
    audio.name = trimmedName;
    markAsModified();
    success("音频名称已更新");
  }

  editingAudioId.value = null;
  editingAudioName.value = "";
}

function cancelAudioEdit() {
  editingAudioId.value = null;
  editingAudioName.value = "";
}

function deleteAudio(audioId: string) {
  if (!localCharacter.audioData) return;

  // 如果正在播放这个音频，先停止
  if (playingAudioId.value === audioId && currentAudio.value) {
    currentAudio.value.pause();
    playingAudioId.value = null;
    currentAudio.value = null;
  }

  localCharacter.audioData = localCharacter.audioData.filter((a) => a.id !== audioId);
  markAsModified();
  success("音频已删除");
}

// ========== 音频素材库 ==========

function openAudioLibrary() {
  showAudioLibrary.value = true;
}

async function handleAudioLibraryConfirm(selectedIds: string[]) {
  try {
    // 从素材 API 获取选中的音频详情
    const selectedAssets = await Promise.all(selectedIds.map((id) => api.asset.getById(id)));

    // 转换为 CharacterAudio 格式并合并到当前角色的音频列表（去重）
    if (!localCharacter.audioData) {
      localCharacter.audioData = [];
    }

    selectedAssets.forEach((asset) => {
      const existingIndex = localCharacter.audioData!.findIndex((a) => a.id === asset.id);
      if (existingIndex === -1) {
        // 转换 Asset 为 CharacterAudio
        const audio: CharacterAudio = {
          id: asset.id,
          name: asset.name,
          url: asset.url,
          duration: formatDuration(asset.duration || 0),
          quality: "高质量",
          size: asset.size,
          createdAt: asset.createdAt,
        };
        localCharacter.audioData!.push(audio);
      }
    });

    markAsModified();
    success(`已添加 ${selectedAssets.length} 个音频`);
  } catch (err) {
    console.error("Failed to add audio from library:", err);
    error("添加音频失败");
  }
}
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 10px;
}

.dark .custom-scrollbar::-webkit-scrollbar-thumb {
  background: #334155;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
