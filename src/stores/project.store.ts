import { defineStore } from "pinia";
import { ref, computed } from "vue";
import type { Project, Segment } from "@/types";
import { api } from "@/services/api/";

export const useProjectStore = defineStore("project", () => {
  const projects = ref<Project[]>([]);
  const selectedProject = ref<Project | null>(null);
  const selectedSegmentId = ref<string>("");
  const isLoading = ref(false);

  const activeSegment = computed<Segment | undefined>(() =>
    selectedProject.value?.segments?.find((s) => s.id === selectedSegmentId.value),
  );

  async function loadProjects() {
    try {
      const names = await api.project.list();
      projects.value = names.map((name: string) => ({
        id: name,
        name: name.split("_").slice(1, -1).join(" ") || name,
        description: "从本地文件夹同步的项目",
        artStyle: "古风仙侠",
        totalWords: 0,
        lastEdited: "刚刚",
        segments: [],
      }));
    } catch (err) {
      console.error("Failed to load projects:", err);
      throw err;
    }
  }

  async function selectProject(projectId: string) {
    const project = projects.value.find((p) => p.id === projectId);
    if (!project) return;

    isLoading.value = true;
    try {
      const details = await api.project.getById(project.id);
      const segments: Segment[] = details.parts.map((part: string) => {
        const storyboardData = details.storyboards?.[part] || [];
        const shots = storyboardData.map((item: any, index: number) => ({
          id: `${part}-${item.shot_number || index}`,
          shotNumber: item.shot_number || `${index + 1}`.padStart(3, "0"),
          type: item.camera_direction || "",
          description: item.story_content || "",
          visualPrompts: item.image_prompt || "",
          videoPrompt: item.video_prompt || "",
          audio:
            item.narration_dialogue && item.audio_music
              ? `${item.narration_dialogue} ${item.audio_music}`
              : item.narration_dialogue || item.audio_music || "",
          imageUrl: undefined,
        }));

        return {
          id: part,
          title: part.replace("part_", "分段 "),
          manuscript: details.part_contents?.[part] || "文本内容加载中...",
          shots,
        };
      });

      selectedProject.value = { ...project, segments };
      if (segments.length > 0) {
        selectedSegmentId.value = "all";
      }
    } catch (err) {
      console.error("Failed to load project details:", err);
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  async function loadStoryboard(segmentId: string) {
    if (!selectedProject.value || !segmentId || segmentId === "all") return;

    try {
      const shots = await api.storyboard.list(selectedProject.value.id, segmentId);
      if (selectedProject.value) {
        selectedProject.value.segments = selectedProject.value.segments.map((seg) =>
          seg.id === segmentId ? { ...seg, shots } : seg,
        );
      }
    } catch (err) {
      console.error("Failed to load storyboard:", err);
      throw err;
    }
  }

  function selectSegment(segmentId: string) {
    selectedSegmentId.value = segmentId;
    if (segmentId && segmentId !== "all") {
      loadStoryboard(segmentId);
    }
  }

  function clearSelection() {
    selectedProject.value = null;
    selectedSegmentId.value = "";
  }

  return {
    projects,
    selectedProject,
    selectedSegmentId,
    activeSegment,
    isLoading,
    loadProjects,
    selectProject,
    selectSegment,
    loadStoryboard,
    clearSelection,
  };
});
