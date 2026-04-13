<template>
  <Layout
    title="素材库"
    description="管理您的图片、视频、音频等创作素材"
    action-text="上传素材"
    :loading="loading"
    @action="triggerFileInput"
    @dragover.prevent="handleDragOver"
    @dragleave.prevent="handleDragLeave"
    @drop.prevent="handleDrop"
  >
    <!-- 拖拽上传遮罩 -->
    <UploadDropZone v-if="isDragging" />

    <!-- 隐藏的文件输入 -->
    <input
      ref="fileInputRef"
      type="file"
      multiple
      accept="image/*,video/*,audio/*"
      class="hidden"
      @change="handleFileSelect"
    />

    <template #toolbar>
      <!-- 筛选标签 -->
      <AssetTypeFilter v-model="selectedType" />

      <!-- 上传进度提示 -->
      <UploadProgress v-if="uploading" :file-count="uploadQueue.length" :progress="uploadProgress" />
    </template>

    <div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <template v-if="!loading && filteredAssets.length === 0">
        <div class="col-span-full">
          <EmptyState
            :icon="PermMediaOutlined"
            :title="selectedType === 'all' ? '还没有素材' : `没有${getTypeLabel(selectedType)}素材`"
            description="点击上方按钮或拖拽文件到此处上传素材，支持图片、视频和音频文件。"
            action-text="上传素材"
            @action="triggerFileInput"
          />
        </div>
      </template>
      <AssetCard
        v-for="asset in filteredAssets"
        :key="asset.id"
        :asset="asset"
        :selectedType="selectedType"
        :is-playing="playingMedia[asset.id]"
        @click="handleAssetClick(asset)"
        @delete="handleDeleteAsset(asset)"
        @toggle-video="toggleVideoPlay(asset.id)"
        @toggle-audio="toggleAudioPlay(asset.id)"
        @set-video-ref="(el) => setMediaRef(asset.id, el)"
        @set-audio-ref="(el) => setMediaRef(asset.id, el)"
      />
    </div>
  </Layout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import type { Asset } from "@/types";
import { assetService } from "@/services/api/";
import { AddOutlined, PermMediaOutlined } from "@vicons/material";
import { useToast } from "@/composables/useToast";
import { useDialog } from "@/composables/useDialog";
import { useAssetUpload } from "../composables/useAssetUpload";
import { useMediaPlayer } from "../composables/useMediaPlayer";
import Layout from "@/components/Layout.vue";
import AssetCard from "../components/AssetCard.vue";
import AssetTypeFilter from "../components/AssetTypeFilter.vue";
import UploadProgress from "../components/UploadProgress.vue";
import UploadDropZone from "../components/UploadDropZone.vue";
import EmptyState from "@/components/EmptyState.vue";

const { success, error } = useToast();
const { confirm } = useDialog();

const loading = ref(false);
const selectedType = ref<string>("all");
const assets = ref<Asset[]>([]);

// 上传功能
const {
  isDragging,
  uploading,
  uploadProgress,
  uploadQueue,
  fileInputRef,
  handleDragOver,
  handleDragLeave,
  handleDrop,
  triggerFileInput,
  handleFileSelect,
} = useAssetUpload(loadAssets);

// 媒体播放功能
const { playingMedia, setMediaRef, toggleVideoPlay, toggleAudioPlay } = useMediaPlayer();

const filteredAssets = computed(() => {
  if (selectedType.value === "all") {
    return assets.value;
  }
  return assets.value.filter((asset) => asset.type === selectedType.value);
});

onMounted(async () => {
  await loadAssets();
});

async function loadAssets() {
  loading.value = true;
  try {
    const result = await assetService.list();
    console.log("loadAssets result:", result);
    // assetService.list() 返回 { assets: Asset[], total, page, limit, totalPages }
    assets.value = result.assets || [];
  } catch (err) {
    console.error("Failed to load assets:", err);
    assets.value = [];
  } finally {
    loading.value = false;
  }
}

function handleAssetClick(asset: Asset) {
  console.log("Selected asset:", asset);
}

function getTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    image: "图片",
    video: "视频",
    audio: "音频",
  };
  return labels[type] || "";
}

async function handleDeleteAsset(asset: Asset) {
  const confirmed = await confirm(`确定要删除素材 "${asset.name}" 吗？\n此操作不可恢复。`, "删除确认");

  if (!confirmed) {
    return;
  }

  // 先从列表中移除，实现乐观更新
  const originalAssets = [...assets.value];
  assets.value = assets.value.filter((a) => a.id !== asset.id);

  try {
    await assetService.del(asset.id);
    success("素材删除成功");
  } catch (err) {
    console.error("删除素材失败:", err);
    // 删除失败，恢复列表
    assets.value = originalAssets;
    error("删除素材失败，请稍后重试");
  }
}
</script>
