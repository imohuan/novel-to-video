<template>
  <header class="h-16 border-b border-slate-200 bg-white px-6">
    <div class="flex h-full items-center justify-between">
      <!-- Left: Logo + Title + Tabs -->
      <div class="flex items-center gap-10">
        <div class="flex cursor-pointer items-center gap-3" @click="navigateTo('projects')">
          <div class="size-6 text-indigo-500">
            <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M42.1739 20.1739L27.8261 5.82609C29.1366 7.13663 28.3989 10.1876 26.2002 13.7654C24.8538 15.9564 22.9595 18.3449 20.6522 20.6522C18.3449 22.9595 15.9564 24.8538 13.7654 26.2002C10.1876 28.3989 7.13663 29.1366 5.82609 27.8261L20.1739 42.1739C21.4845 43.4845 24.5355 42.7467 28.1133 40.548C30.3042 39.2016 32.6927 37.3073 35 35C37.3073 32.6927 39.2016 30.3042 40.548 28.1133C42.7467 24.5355 43.4845 21.4845 42.1739 20.1739Z"
                fill="currentColor"
              ></path>
            </svg>
          </div>
          <span class="font-bold text-slate-800">StoryFlow</span>
        </div>

        <nav class="flex items-center gap-1">
          <button class="nav-item" :class="{ 'nav-item-active': isActive('projects') }" @click="navigateTo('projects')">
            <GridViewOutlined class="size-4" />
            <span>项目</span>
          </button>
          <button
            v-if="isActive('editor')"
            class="nav-item"
            :class="{ 'nav-item-active': isActive('editor') }"
            @click="navigateTo('editor')"
          >
            <EditOutlined class="size-4" />
            <span>编辑器</span>
          </button>
          <button
            class="nav-item"
            :class="{ 'nav-item-active': isActive('characters') }"
            @click="navigateTo('characters')"
          >
            <FingerprintOutlined class="size-4" />
            <span>角色设计</span>
          </button>
          <button class="nav-item" :class="{ 'nav-item-active': isActive('assets') }" @click="navigateTo('assets')">
            <PermMediaOutlined class="size-4" />
            <span>素材库</span>
          </button>
          <button
            class="nav-item"
            :class="{ 'nav-item-active': isActive('resource-generator') }"
            @click="navigateTo('resource-generator')"
          >
            <AutoAwesomeOutlined class="size-4" />
            <span>资源生成</span>
          </button>
        </nav>
      </div>

      <!-- Right: Settings + Avatar -->
      <div class="flex items-center gap-4">
        <button
          class="flex size-9 items-center justify-center rounded-full text-slate-400 transition-all outline-none hover:bg-slate-100 hover:text-slate-600"
          @click="navigateTo('settings')"
        >
          <SettingsOutlined class="size-5" />
        </button>
        <!-- <div class="size-8 overflow-hidden rounded-full bg-slate-200 ring-2 ring-white">
          <img src="https://api.dicebear.com/7.x/micah/svg?seed=Lucky" alt="User" />
        </div> -->
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { useRouter, useRoute } from "vue-router";
import { GlobalView } from "@/types";
import { useUIStore } from "@/stores/ui.store";
import {
  GridViewOutlined,
  EditOutlined,
  FingerprintOutlined,
  PermMediaOutlined,
  SettingsOutlined,
  AutoAwesomeOutlined,
} from "@vicons/material";

const router = useRouter();
const route = useRoute();
const uiStore = useUIStore();

function navigateTo(view: string) {
  const viewMap: Record<string, GlobalView> = {
    projects: GlobalView.PROJECTS,
    editor: GlobalView.EDITOR,
    characters: GlobalView.CHARACTERS,
    assets: GlobalView.ASSETS,
    settings: GlobalView.SETTINGS,
    setup: GlobalView.SETUP,
    "resource-generator": GlobalView.RESOURCE_GENERATOR,
  };

  const targetView = viewMap[view];
  if (targetView) {
    uiStore.setView(targetView);
  }
  router.push(`/studio/${view}`);
}

function isActive(view: string) {
  return route.path.includes(`/studio/${view}`);
}
</script>

<style scoped>
.nav-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.3rem 0.75rem;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: #64748b;
  outline: none;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.nav-item:hover {
  color: #1e293b;
  background-color: #f1f5f9;
}

.nav-item-active {
  color: #4f46e5;
  background-color: #f5f3ff;
  font-weight: 600;
}
</style>
