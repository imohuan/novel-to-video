import { defineStore } from "pinia";
import { ref } from "vue";
import type { Character } from "@/types";
import { api } from "@/services/api/";

export const useCharacterStore = defineStore("character", () => {
  const characters = ref<Character[]>([]);
  const selectedCharacter = ref<Character | null>(null);
  const isLoading = ref(false);

  async function loadCharacters() {
    isLoading.value = true;
    try {
      characters.value = await api.character.list();
    } catch (err) {
      console.error("Failed to load characters:", err);
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  function selectCharacter(character: Character | null) {
    selectedCharacter.value = character;
  }

  async function updateCharacter(characterId: string, data: Partial<Character>) {
    try {
      await api.character.update(characterId, data);
      const index = characters.value.findIndex((c) => c.id === characterId);
      if (index !== -1) {
        const updated = { ...characters.value[index], ...data } as Character;
        characters.value[index] = updated;
      }
      if (selectedCharacter.value?.id === characterId) {
        selectedCharacter.value = { ...selectedCharacter.value, ...data } as Character;
      }
    } catch (err) {
      console.error("Failed to update character:", err);
      throw err;
    }
  }

  async function createCharacter(data: Omit<Character, "id" | "createdAt" | "updatedAt">) {
    try {
      const newCharacter = await api.character.add({ name: data.name, description: data.description });
      characters.value.push(newCharacter);
      return newCharacter;
    } catch (err) {
      console.error("Failed to create character:", err);
      throw err;
    }
  }

  async function deleteCharacter(characterId: string) {
    try {
      await api.character.del(characterId);
      characters.value = characters.value.filter((c) => c.id !== characterId);
      if (selectedCharacter.value?.id === characterId) {
        selectedCharacter.value = null;
      }
    } catch (err) {
      console.error("Failed to delete character:", err);
      throw err;
    }
  }

  return {
    characters,
    selectedCharacter,
    isLoading,
    loadCharacters,
    selectCharacter,
    updateCharacter,
    createCharacter,
    deleteCharacter,
  };
});
