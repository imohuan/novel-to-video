<template>
  <div class="flex h-screen flex-col overflow-hidden bg-white">
    <StudioHeader />
    <main class="flex flex-1 flex-col overflow-hidden">
      <RouterView />
    </main>
    <StudioFooter
      v-if="
        uiStore.currentView === GlobalView.EDITOR &&
        projectStore.selectedSegmentId &&
        projectStore.selectedSegmentId !== 'all' &&
        projectStore.activeSegment
      "
      :segment="projectStore.activeSegment"
      :total-segments="projectStore.selectedProject?.segments?.length || 0"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from "vue";
import { RouterView } from "vue-router";
import { GlobalView } from "@/types";
import { useProjectStore } from "@/stores/project.store";
import { useUIStore } from "@/stores/ui.store";
import StudioHeader from "../components/StudioHeader.vue";
import StudioFooter from "../components/StudioFooter.vue";

const projectStore = useProjectStore();
const uiStore = useUIStore();

onMounted(async () => {
  try {
    await projectStore.loadProjects();
  } catch (err) {
    console.error("Failed to load projects:", err);
  }
});
</script>
