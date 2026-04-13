<template>
  <Layout
    title="角色管理"
    description="管理您的小说角色和生成角色图像"
    action-text="新建角色"
    :loading="loading"
    @action="createNewCharacter"
  >
    <EmptyState
      v-if="!loading && characters.length === 0"
      :icon="PersonOutlined"
      title="还没有角色"
      description="创建您的第一个角色，为您的小说添加生动的人物形象。"
      action-text="创建第一个角色"
      @action="createNewCharacter"
    />

    <div v-else class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      <CharacterCard
        v-for="character in characters"
        :key="character.id"
        :character="character"
        @click="goToCharacterDetail"
        @delete="handleDeleteCharacter"
      />
    </div>

    <!-- 删除确认对话框 -->
    <Teleport to="body">
      <Transition name="fade">
        <div
          v-if="showDeleteDialog"
          class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          @click.self="showDeleteDialog = false"
        >
          <div class="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 class="mb-4 text-lg font-semibold text-slate-900">确认删除</h3>
            <p class="mb-6 text-sm text-slate-600">
              确定要删除角色
              <span class="font-semibold text-slate-900">{{ characterToDelete?.name }}</span> 吗？此操作无法撤销。
            </p>
            <div class="flex gap-3">
              <button
                class="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                @click="showDeleteDialog = false"
              >
                取消
              </button>
              <button
                class="flex-1 rounded-lg bg-red-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-600"
                @click="confirmDelete"
                :disabled="deleting"
              >
                {{ deleting ? "删除中..." : "确认删除" }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </Layout>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import type { Character } from "@/types";
import { api } from "@/services/api/";
import { useToast } from "@/composables/useToast";
import { PersonOutlined } from "@vicons/material";
import Layout from "@/components/Layout.vue";
import CharacterCard from "../components/CharacterCard.vue";
import EmptyState from "@/components/EmptyState.vue";

const router = useRouter();
const { success, error } = useToast();
const characters = ref<Character[]>([]);
const loading = ref(false);
const showDeleteDialog = ref(false);
const characterToDelete = ref<Character | null>(null);
const deleting = ref(false);

onMounted(async () => {
  loading.value = true;
  try {
    characters.value = await api.character.list();
  } catch (err) {
    console.error("Failed to load characters:", err);
    error("加载角色列表失败");
  } finally {
    loading.value = false;
  }
});

async function createNewCharacter() {
  try {
    const newCharacter = await api.character.add({
      name: "新角色",
      description: "",
    });
    characters.value.unshift(newCharacter);
    goToCharacterDetail(newCharacter);
  } catch (err) {
    console.error("Failed to create character:", err);
    error("创建角色失败");
  }
}

function goToCharacterDetail(character: Character) {
  router.push({
    name: "CharacterGenerator",
    params: { id: character.id },
  });
}

function handleDeleteCharacter(character: Character) {
  characterToDelete.value = character;
  showDeleteDialog.value = true;
}

async function confirmDelete() {
  if (!characterToDelete.value) return;

  deleting.value = true;
  try {
    await api.character.del(characterToDelete.value.id);
    characters.value = characters.value.filter((c) => c.id !== characterToDelete.value!.id);
    success("角色已删除");
    showDeleteDialog.value = false;
    characterToDelete.value = null;
  } catch (err) {
    console.error("Failed to delete character:", err);
    error("删除角色失败");
  } finally {
    deleting.value = false;
  }
}
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
