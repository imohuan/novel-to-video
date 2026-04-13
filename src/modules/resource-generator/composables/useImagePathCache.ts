import { useLocalStorage } from "@vueuse/core";
import { uploadService } from "@/services/api/upload.service";

// 全局图片路径缓存 Map (id -> path)
const imagePathCache = useLocalStorage<Record<string, string>>(
  "image-path-cache",
  {},
  {
    mergeDefaults: true,
  },
);

export function useImagePathCache() {
  /**
   * 获取图片路径，优先从缓存读取，缺失的从服务器批量获取
   * @param ids 图片 ID 数组
   * @returns 图片路径数组（保持顺序）
   */
  async function getImagePaths(ids: string[]): Promise<string[]> {
    if (ids.length === 0) return [];

    // 分离已缓存和未缓存的 ID
    const cachedPaths: string[] = [];
    const uncachedIds: string[] = [];
    const idIndexMap = new Map<string, number>(); // 记录原始顺序

    ids.forEach((id, index) => {
      idIndexMap.set(id, index);
      if (imagePathCache.value[id]) {
        cachedPaths.push(imagePathCache.value[id]!);
      } else {
        uncachedIds.push(id);
      }
    });

    // 如果有未缓存的 ID，批量获取
    if (uncachedIds.length > 0) {
      try {
        const paths = await uploadService.getFilePaths(uncachedIds);

        // 更新缓存
        paths.forEach((item) => {
          imagePathCache.value[item.id] = item.path;
        });
      } catch (error) {
        console.error("Failed to fetch image paths:", error);
      }
    }

    // 按原始顺序返回路径
    return ids.map((id) => imagePathCache.value[id]).filter((path): path is string => !!path);
  }

  /**
   * 批量添加图片路径到缓存
   * @param entries 图片 ID 和路径的映射数组
   */
  function addToCache(entries: Array<{ id: string; path: string }>) {
    entries.forEach(({ id, path }) => {
      imagePathCache.value[id] = path;
    });
  }

  /**
   * 检查某个 ID 是否已缓存
   * @param id 图片 ID
   */
  function hasCache(id: string): boolean {
    return !!imagePathCache.value[id];
  }

  /**
   * 清除缓存
   */
  function clearCache() {
    imagePathCache.value = {};
  }

  /**
   * 获取缓存的路径（如果存在）
   * @param id 图片 ID
   */
  function getCachedPath(id: string): string | undefined {
    return imagePathCache.value[id];
  }

  return {
    getImagePaths,
    addToCache,
    hasCache,
    clearCache,
    getCachedPath,
  };
}
