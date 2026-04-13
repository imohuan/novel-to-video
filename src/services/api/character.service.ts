import { BaseApiService } from "./base.service";
import type { Character, CharacterResource, CharacterAudio } from "@/types";
import { resolveStaticUrl } from "@/config";

export interface CreateCharacterData {
  name: string;
  description?: string;
}

export interface UpdateCharacterData {
  name?: string;
  description?: string;
  imageUrl?: string;
  prompt?: string;
  resources?: CharacterResource[];
  audioData?: CharacterAudio[];
}

class CharacterService extends BaseApiService {
  async list(): Promise<Character[]> {
    const characters = await this.get<Character[]>("/characters");
    return characters.map((character) => this.resolveCharacterUrls(character));
  }

  async getById(characterId: string): Promise<Character> {
    const character = await this.get<Character>(`/characters/${characterId}`);
    return this.resolveCharacterUrls(character);
  }

  async add(data: CreateCharacterData): Promise<Character> {
    const character = await this.post<Character>("/characters", data);
    return this.resolveCharacterUrls(character);
  }

  async update(characterId: string, data: UpdateCharacterData): Promise<Character> {
    const character = await this.put<Character>(`/characters/${characterId}`, data);
    return this.resolveCharacterUrls(character);
  }

  async del(characterId: string): Promise<void> {
    return this.delete(`/characters/${characterId}`);
  }

  async generateImage(characterId: string, formData: FormData): Promise<any> {
    return this.post(`/characters/${characterId}/generate`, formData);
  }

  async getGenerationStatus(characterId: string, taskId: string): Promise<any> {
    return this.get(`/characters/${characterId}/generate/${taskId}`);
  }

  /**
   * 将角色中的相对URL转换为完整URL
   */
  private resolveCharacterUrls(character: Character): Character {
    return {
      ...character,
      imageUrl: character.imageUrl ? resolveStaticUrl(character.imageUrl) : undefined,
      referenceImages: character.referenceImages?.map((url) => resolveStaticUrl(url)),
      resources: character.resources?.map((resource) => ({
        ...resource,
        url: resolveStaticUrl(resource.url),
        thumbnailUrl: resource.thumbnailUrl ? resolveStaticUrl(resource.thumbnailUrl) : undefined,
      })),
      audioData: character.audioData?.map((audio) => ({
        ...audio,
        url: resolveStaticUrl(audio.url),
      })),
    };
  }
}

export const characterService = new CharacterService();
