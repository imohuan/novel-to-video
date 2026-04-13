<template>
  <Layout
    title="我的项目"
    description="管理和创建您的小说转视频改编项目。"
    action-text="新建项目"
    :loading="loading"
    @action="handleNewProject"
  >
    <EmptyState
      v-if="!loading && projectStore.projects.length === 0"
      :icon="MovieCreationOutlined"
      title="还没有项目"
      description="创建您的第一个小说转视频项目，开始您的创作之旅。"
      action-text="创建第一个项目"
      @action="handleNewProject"
    />

    <div v-else class="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
      <div
        v-for="project in projectStore.projects"
        :key="project.id"
        class="group flex cursor-pointer flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all hover:shadow-md"
        @click="handleSelectProject(project)"
      >
        <div
          class="flex h-32 items-center justify-center border-b border-gray-100 bg-slate-100 transition-colors group-hover:bg-slate-50"
        >
          <MovieCreationOutlined class="size-9 text-slate-300" />
        </div>
        <div class="p-6">
          <div class="mb-2 flex items-start justify-between">
            <h3 class="text-lg font-bold text-slate-900">{{ project.name }}</h3>
            <span class="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-600 uppercase">
              {{ project.artStyle }}
            </span>
          </div>
          <p class="mb-4 line-clamp-2 text-sm text-slate-500">{{ project.description }}</p>
          <div class="mt-auto flex items-center justify-between border-t border-gray-50 pt-4 text-xs text-slate-400">
            <span class="flex items-center gap-1">
              <DescriptionOutlined class="size-4" />
              {{ project.totalWords.toLocaleString() }} 字
            </span>
            <span>编辑于 {{ project.lastEdited }}</span>
          </div>
        </div>
      </div>
    </div>
  </Layout>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import type { Project } from "@/types";
import { useProjectStore } from "@/stores/project.store";
import { useUIStore } from "@/stores/ui.store";
import { GlobalView } from "@/types";
import { MovieCreationOutlined, DescriptionOutlined } from "@vicons/material";
import { useToast } from "@/composables/useToast";
import Layout from "@/components/Layout.vue";
import EmptyState from "@/components/EmptyState.vue";

const router = useRouter();
const projectStore = useProjectStore();
const uiStore = useUIStore();
const { error } = useToast();
const loading = ref(false);

onMounted(async () => {
  loading.value = true;
  try {
    await projectStore.loadProjects();
  } catch (err) {
    console.error("Failed to load projects:", err);
    error("加载项目列表失败");
  } finally {
    loading.value = false;
  }
});

async function handleSelectProject(project: Project) {
  if (!project || !project.id) {
    handleNewProject();
    return;
  }

  try {
    await projectStore.selectProject(project.id);
    uiStore.setView(GlobalView.EDITOR);
    router.push({ name: "Editor", params: { projectName: project.name } });
  } catch (err) {
    console.error("Failed to select project:", err);
    error("无法加载项目详情，请确保后端服务已启动。");
  }
}

function handleNewProject() {
  uiStore.setView(GlobalView.SETUP);
  router.push("/studio/setup");
}
</script>
