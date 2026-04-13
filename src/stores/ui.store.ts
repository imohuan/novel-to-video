import { defineStore } from "pinia";
import { ref } from "vue";
import { GlobalView, ViewMode, StoryboardLayout, GridMode } from "@/types";

export const useUIStore = defineStore("ui", () => {
  const currentView = ref<GlobalView>(GlobalView.PROJECTS);
  const viewMode = ref<ViewMode>(ViewMode.STORYBOARD);
  const storyboardLayout = ref<StoryboardLayout>(StoryboardLayout.LIST);
  const gridMode = ref<GridMode>(GridMode.SINGLE);

  function setView(view: GlobalView) {
    currentView.value = view;
  }

  function setViewMode(mode: ViewMode) {
    viewMode.value = mode;
  }

  function setStoryboardLayout(layout: StoryboardLayout) {
    storyboardLayout.value = layout;
  }

  function setGridMode(mode: GridMode) {
    gridMode.value = mode;
  }

  return {
    currentView,
    viewMode,
    storyboardLayout,
    gridMode,
    setView,
    setViewMode,
    setStoryboardLayout,
    setGridMode,
  };
});
