import { defineStore } from "pinia";
import { ref } from "vue";
import type { Asset, AssetType } from "@/types";
import { api } from "@/services/api/";

export const useAssetStore = defineStore("asset", () => {
  const assets = ref<Asset[]>([]);
  const selectedAsset = ref<Asset | null>(null);
  const isLoading = ref(false);

  async function loadAssets() {
    isLoading.value = true;
    try {
      const result = await api.asset.list();
      // api.asset.list() 返回 { assets: Asset[], total, page, limit, totalPages }
      assets.value = result.assets || [];
    } catch (err) {
      console.error("Failed to load assets:", err);
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  function selectAsset(asset: Asset | null) {
    selectedAsset.value = asset;
  }

  async function uploadAsset(file: File, type: AssetType) {
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", type);
      const result = await api.upload.uploadFile(formData);
      const newAsset: Asset = {
        id: Date.now().toString(),
        name: file.name,
        type,
        url: result.url,
        size: file.size,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      assets.value.push(newAsset);
      return newAsset;
    } catch (err) {
      console.error("Failed to upload asset:", err);
      throw err;
    }
  }

  async function deleteAsset(assetId: string) {
    try {
      await api.asset.del(assetId);
      assets.value = assets.value.filter((a) => a.id !== assetId);
      if (selectedAsset.value?.id === assetId) {
        selectedAsset.value = null;
      }
    } catch (err) {
      console.error("Failed to delete asset:", err);
      throw err;
    }
  }

  return {
    assets,
    selectedAsset,
    isLoading,
    loadAssets,
    selectAsset,
    uploadAsset,
    deleteAsset,
  };
});
