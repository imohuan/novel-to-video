import { BaseApiService } from "./base.service";
import type { Asset } from "@/types";
import { resolveStaticUrl } from "@/config";

export interface UpdateAssetData {
  name?: string;
  tags?: string;
  description?: string;
}

export interface AssetListResponse {
  assets: Asset[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AssetListParams {
  type?: "image" | "video" | "audio" | "model";
  tags?: string;
  page?: number;
  limit?: number;
}

class AssetService extends BaseApiService {
  async list(params?: AssetListParams): Promise<AssetListResponse> {
    const queryParams = new URLSearchParams();

    if (params?.type) queryParams.append("type", params.type);
    if (params?.tags) queryParams.append("tags", params.tags);
    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.limit) queryParams.append("limit", params.limit.toString());

    const queryString = queryParams.toString();
    const url = queryString ? `/assets?${queryString}` : "/assets";

    const response = await this.get<AssetListResponse>(url);

    // 将相对URL转换为完整URL
    return {
      ...response,
      assets: response.assets.map((asset) => ({
        ...asset,
        url: resolveStaticUrl(asset.url),
        thumbnailUrl: asset.thumbnailUrl ? resolveStaticUrl(asset.thumbnailUrl) : undefined,
      })),
    };
  }

  async getById(assetId: string): Promise<Asset> {
    const asset = await this.get<Asset>(`/assets/${assetId}`);
    // 将相对URL转换为完整URL
    return {
      ...asset,
      url: resolveStaticUrl(asset.url),
      thumbnailUrl: asset.thumbnailUrl ? resolveStaticUrl(asset.thumbnailUrl) : undefined,
    };
  }

  async update(assetId: string, data: UpdateAssetData): Promise<Asset> {
    return this.put(`/assets/${assetId}`, data);
  }

  async del(assetId: string): Promise<void> {
    return this.delete(`/assets/${assetId}`);
  }

  async upload(file: File, thumbnail?: Blob | null): Promise<Asset> {
    const formData = new FormData();
    formData.append("file", file);

    if (thumbnail) {
      formData.append("thumbnail", thumbnail, "thumbnail.jpg");
    }

    const asset = await this.post<Asset>("/assets/upload", formData);

    // 将相对URL转换为完整URL
    return {
      ...asset,
      url: resolveStaticUrl(asset.url),
      thumbnailUrl: asset.thumbnailUrl ? resolveStaticUrl(asset.thumbnailUrl) : undefined,
    };
  }

  async uploadBatch(files: File[]): Promise<Asset[]> {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append("files", file);
    });

    const response = await this.post<{ assets: Asset[] }>("/assets/upload/batch", formData);

    // 将相对URL转换为完整URL
    return response.assets.map((asset) => ({
      ...asset,
      url: resolveStaticUrl(asset.url),
      thumbnailUrl: asset.thumbnailUrl ? resolveStaticUrl(asset.thumbnailUrl) : undefined,
    }));
  }
}

export const assetService = new AssetService();
