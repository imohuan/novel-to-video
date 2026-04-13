<template>
  <div v-if="project" class="relative flex flex-1 overflow-hidden">
    <!-- 左侧边栏 -->
    <div
      class="sidebar-wrapper relative shrink-0 overflow-hidden transition-all duration-300"
      :class="isSidebarCollapsed ? 'w-0' : 'w-64'"
    >
      <div class="h-full w-64">
        <EditorSidebar
          :segments="project.segments"
          :selected-segment-id="selectedSegmentId"
          @select-segment="selectSegment"
        />

        <!-- 折叠按钮（在侧边栏右上角） -->
        <button
          v-if="!isSidebarCollapsed"
          class="absolute top-2 right-2 z-20 flex size-7 items-center justify-center rounded-md transition-all hover:bg-gray-100"
          title="折叠侧边栏 (Tab)"
          @click="toggleSidebar"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="size-4 text-gray-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
          </svg>
        </button>
      </div>
    </div>

    <section class="relative flex flex-1 flex-col overflow-hidden">
      <!-- 统一的顶部工具栏 -->
      <div
        class="flex h-[50px] shrink-0 items-center justify-between border-b border-gray-200 bg-white/95 px-8 backdrop-blur-sm"
      >
        <div class="flex items-center gap-6">
          <!-- 展开按钮（折叠后显示在文稿预览左侧） -->
          <button
            v-if="isSidebarCollapsed"
            class="flex size-7 items-center justify-center rounded-md transition-all hover:bg-gray-100"
            title="展开侧边栏 (Tab)"
            @click="toggleSidebar"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="size-4 text-gray-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
            </svg>
          </button>

          <div class="flex gap-6">
            <button
              class="flex items-center border-b-2 px-1 text-sm font-bold transition-all"
              :class="
                viewMode === ViewMode.STORYBOARD
                  ? 'border-[#1313ec] text-[#1313ec]'
                  : 'border-transparent text-gray-500 hover:text-[#1313ec]'
              "
              @click="changeViewMode(ViewMode.STORYBOARD)"
            >
              分镜预览
            </button>
            <button
              class="flex items-center border-b-2 px-1 text-sm font-bold transition-all"
              :class="
                viewMode === ViewMode.MANUSCRIPT
                  ? 'border-[#1313ec] text-[#1313ec]'
                  : 'border-transparent text-gray-500 hover:text-[#1313ec]'
              "
              @click="changeViewMode(ViewMode.MANUSCRIPT)"
            >
              文稿预览
            </button>
          </div>
          <div class="h-4 w-px bg-gray-200"></div>

          <!-- 文稿模式的信息 -->
          <div v-if="viewMode === ViewMode.MANUSCRIPT" class="flex items-center gap-2">
            <DescriptionOutlined class="size-5 text-slate-400" />
            <span class="text-sm font-semibold text-slate-900">
              {{ isShowingAll ? "全部分段" : `part_${activeSegment?.id}.txt` }}
            </span>
            <span class="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500 uppercase"
              >预览模式</span
            >
          </div>

          <!-- 分镜模式的信息 -->
          <div v-else class="flex items-center gap-2">
            <AutoAwesomeMotionOutlined class="size-5 text-slate-400" />
            <span class="text-sm font-semibold text-slate-900">
              {{ isShowingAll ? "全部分镜" : "分镜审核" }}
            </span>
            <span class="text-xs text-slate-400">
              {{ isShowingAll ? `共 ${allShots.length} 个镜头` : `${activeSegment?.title} 的视觉流` }}
            </span>
          </div>
        </div>

        <!-- 右侧工具栏 -->
        <div class="flex items-center gap-4">
          <!-- 文稿模式的工具 -->
          <template v-if="viewMode === ViewMode.MANUSCRIPT">
            <div class="flex items-center gap-4 text-xs font-medium text-slate-400">
              <span>字数: {{ characterCount.toLocaleString() }}</span>
              <span class="h-3 w-px bg-gray-200"></span>
              <span>段落: {{ totalParagraphs }}</span>
              <span v-if="isShowingAll" class="h-3 w-px bg-gray-200"></span>
              <span v-if="isShowingAll">分段: {{ segments.length }}</span>
              <span class="h-3 w-px bg-gray-200"></span>
              <div class="flex items-center gap-3">
                <FormatSizeOutlined class="size-4" />
                <input
                  v-model="fontSize"
                  type="range"
                  min="12"
                  max="32"
                  class="h-1 w-24 cursor-pointer appearance-none rounded-lg accent-[#1313ec]"
                  :style="{
                    background: `linear-gradient(to right, #1313ec 0%, #1313ec ${((fontSize - 12) / 20) * 100}%, #e2e8f0 ${((fontSize - 12) / 20) * 100}%, #e2e8f0 100%)`,
                  }"
                />
                <span class="min-w-8 font-mono text-xs text-slate-600">{{ fontSize }}px</span>
              </div>
              <span class="h-3 w-px bg-gray-200"></span>
              <span>编码格式: UTF-8</span>
            </div>
          </template>

          <!-- 分镜模式的工具 -->
          <template v-else>
            <!-- 组合模式切换 -->
            <div class="ml-4 flex h-8 items-center rounded-lg bg-gray-100 p-1">
              <button
                class="flex h-full items-center justify-center rounded px-3 text-xs font-medium transition-all"
                :class="
                  gridMode === GridMode.SINGLE
                    ? 'bg-white text-[#1313ec] shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                "
                title="单图模式"
                @click="gridMode = GridMode.SINGLE"
              >
                1x1
              </button>
              <button
                class="flex h-full items-center justify-center rounded px-3 text-xs font-medium transition-all"
                :class="
                  gridMode === GridMode.GRID_2X2
                    ? 'bg-white text-[#1313ec] shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                "
                title="2x2 模式"
                @click="gridMode = GridMode.GRID_2X2"
              >
                2x2
              </button>
              <button
                class="flex h-full items-center justify-center rounded px-3 text-xs font-medium transition-all"
                :class="
                  gridMode === GridMode.GRID_3X3
                    ? 'bg-white text-[#1313ec] shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                "
                title="3x3 模式"
                @click="gridMode = GridMode.GRID_3X3"
              >
                3x3
              </button>
            </div>

            <div class="flex h-8 items-center rounded-lg bg-gray-100 p-1">
              <button
                class="flex h-full items-center justify-center rounded px-2 transition-all"
                :class="
                  layout === StoryboardLayout.LIST
                    ? 'bg-white font-bold text-[#1313ec] shadow-sm'
                    : 'text-gray-400 hover:text-gray-600'
                "
                title="列表视图"
                @click="layout = StoryboardLayout.LIST"
              >
                <ViewListOutlined class="size-[18px]" />
              </button>
              <button
                class="flex h-full items-center justify-center rounded px-2 transition-all"
                :class="
                  layout === StoryboardLayout.GRID
                    ? 'bg-white font-bold text-[#1313ec] shadow-sm'
                    : 'text-gray-400 hover:text-gray-600'
                "
                title="网格视图"
                @click="layout = StoryboardLayout.GRID"
              >
                <GridViewOutlined class="size-[18px]" />
              </button>
            </div>

            <Dropdown placement="bottom-end">
              <template #trigger="{ isOpen }">
                <button
                  class="flex h-8 items-center gap-2 rounded-lg border px-3 text-xs font-medium transition-colors"
                  :class="[
                    filterType !== '全部'
                      ? 'border-[#1313ec] bg-[#1313ec]/5 text-[#1313ec]'
                      : 'border-gray-200 bg-white text-slate-700 hover:bg-gray-50',
                    isOpen && 'ring-2 ring-[#1313ec]/20',
                  ]"
                >
                  <FilterListOutlined class="size-4" />
                  {{ filterType === "全部" ? "筛选" : filterType }}
                </button>
              </template>

              <template #default="{ close }">
                <div class="w-40 py-2">
                  <button
                    v-for="type in shotTypes"
                    :key="type"
                    class="w-full px-4 py-2 text-left text-sm transition-colors hover:bg-gray-50"
                    :class="filterType === type ? 'font-bold text-[#1313ec]' : 'text-slate-600'"
                    @click="
                      filterType = type;
                      close();
                    "
                  >
                    {{ type }}
                  </button>
                </div>
              </template>
            </Dropdown>
          </template>
        </div>
      </div>

      <!-- 内容区域 -->
      <div class="custom-scrollbar flex-1 overflow-y-auto bg-[#f8f9fa]">
        <!-- 文稿视图 -->
        <div v-if="viewMode === ViewMode.MANUSCRIPT" class="mx-auto w-full max-w-6xl p-8">
          <div class="min-w-0 flex-1 rounded-lg bg-white p-12 shadow-sm">
            <div
              v-for="(seg, segIdx) in segments"
              :key="seg.id"
              :class="segIdx > 0 ? 'mt-16 border-t border-gray-200 pt-16' : ''"
            >
              <h1 class="mb-10 text-3xl leading-tight font-bold text-slate-900">{{ seg.title }}</h1>
              <p
                v-for="(line, idx) in getLines(seg.manuscript)"
                :key="idx"
                class="mb-6 leading-relaxed font-normal text-slate-700"
                :style="{ fontSize: `${fontSize}px`, lineHeight: `${fontSize * 1.8}px` }"
              >
                {{ line || "\u00A0" }}
              </p>
            </div>
          </div>
        </div>

        <!-- 分镜视图 -->
        <div v-else :class="layout === StoryboardLayout.GRID ? 'p-8' : 'mx-auto p-8'">
          <div v-if="layout === StoryboardLayout.LIST" class="w-full space-y-6">
            <template v-if="isShowingAll">
              <div
                v-for="(seg, segIdx) in segments"
                :key="seg.id"
                :class="segIdx > 0 ? 'mt-12 border-t-2 border-gray-300 pt-12' : ''"
              >
                <template v-if="getSegmentShots(seg).length > 0">
                  <h2 class="mb-6 flex items-center gap-2 text-xl font-bold text-slate-900">
                    <SegmentOutlined class="size-5 text-[#1313ec]" />
                    {{ seg.title }}
                    <span class="ml-2 text-sm font-normal text-slate-400"
                      >({{ getSegmentShots(seg).length }} 个镜头)</span
                    >
                  </h2>
                  <div class="space-y-6">
                    <!-- 单图模式使用原有ShotCard -->
                    <template v-if="gridMode === GridMode.SINGLE">
                      <ShotCard
                        v-for="shot in getSegmentShots(seg)"
                        :key="shot.id"
                        :shot="shot"
                        :project-id="project.id"
                        :segment-id="seg.id"
                      />
                    </template>
                    <!-- 多图模式使用ShotGroupCard -->
                    <template v-else>
                      <ShotGroupCard
                        v-for="(group, groupIdx) in getSegmentGroupedShots(seg)"
                        :key="`group-${seg.id}-${groupIdx}`"
                        :shots="group"
                        :project-id="project.id"
                        :segment-id="seg.id"
                        :grid-mode="gridMode"
                        :group-index="groupIdx"
                      />
                    </template>
                  </div>
                </template>
              </div>
            </template>
            <template v-else>
              <!-- 单图模式使用原有ShotCard -->
              <template v-if="gridMode === GridMode.SINGLE">
                <ShotCard
                  v-for="shot in filteredShots"
                  :key="shot.id"
                  :shot="shot"
                  :project-id="project.id"
                  :segment-id="activeSegment?.id || ''"
                />
              </template>
              <!-- 多图模式使用ShotGroupCard -->
              <template v-else>
                <ShotGroupCard
                  v-for="(group, groupIdx) in groupedShots"
                  :key="`group-${groupIdx}`"
                  :shots="group"
                  :project-id="project.id"
                  :segment-id="activeSegment?.id || ''"
                  :grid-mode="gridMode"
                  :group-index="groupIdx"
                />
              </template>
            </template>
            <div v-if="filteredShots.length === 0" class="py-20 text-center text-slate-400">
              没有找到符合条件的镜头。
            </div>
          </div>

          <!-- 网格视图 - 仅单图模式 -->
          <div v-else class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <ShotGridItem
              v-for="(shot, index) in filteredShots"
              :key="shot.id"
              :shot="shot"
              :index="index"
              :part-id="isShowingAll ? 'all' : activeSegment!.id"
            />
            <button
              v-if="!isShowingAll"
              class="group flex min-h-[280px] flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border-2 border-dashed border-gray-200 bg-white p-6 shadow-sm transition-colors hover:border-[#1313ec]"
            >
              <div
                class="flex size-12 items-center justify-center rounded-full bg-gray-50 transition-colors group-hover:bg-[#1313ec]/10"
              >
                <AddOutlined class="text-gray-400 group-hover:text-[#1313ec]" />
              </div>
              <p class="text-sm font-semibold text-gray-500 group-hover:text-[#1313ec]">插入新分镜</p>
            </button>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import type { Segment, Shot } from "@/types";
import { ViewMode, StoryboardLayout, GridMode } from "@/types";
import EditorSidebar from "../components/EditorSidebar.vue";
import ShotCard from "../components/ShotCard.vue";
import ShotGroupCard from "../components/ShotGroupCard.vue";
import ShotGridItem from "../components/ShotGridItem.vue";
import Dropdown from "@/components/Dropdown.vue";
import {
  DescriptionOutlined,
  AutoAwesomeMotionOutlined,
  FormatSizeOutlined,
  ViewListOutlined,
  GridViewOutlined,
  FilterListOutlined,
  SegmentOutlined,
  AddOutlined,
} from "@vicons/material";

import { useProjectStore } from "@/stores/project.store";
import { useUIStore } from "@/stores/ui.store";

const route = useRoute();
const router = useRouter();
const projectStore = useProjectStore();
const uiStore = useUIStore();

// 获取路由参数中的项目名称
const projectName = computed(() => route.params.projectName as string);

// 检查项目名称是否存在，不存在则跳转到项目页面
if (!projectName.value) {
  router.replace({ name: "Projects" });
}

const project = computed(() => projectStore.selectedProject!);
const selectedSegmentId = computed(() => projectStore.selectedSegmentId);
const viewMode = computed(() => uiStore.viewMode);

function selectSegment(id: string) {
  projectStore.selectSegment(id);
}

function changeViewMode(mode: (typeof ViewMode)[keyof typeof ViewMode]) {
  uiStore.setViewMode(mode);
}

const fontSize = ref(18);
const layout = ref(StoryboardLayout.LIST);
const gridMode = ref(GridMode.SINGLE);
const filterType = ref("全部");

// 当选择2x2或3x3模式时，自动切换到列表模式
watch(gridMode, (newMode) => {
  if (newMode === GridMode.GRID_2X2 || newMode === GridMode.GRID_3X3) {
    layout.value = StoryboardLayout.LIST;
  }
});
const isSidebarCollapsed = ref(false);

const shotTypes = ["全部", "特写", "全景", "中景", "远景"];

// 切换侧边栏
function toggleSidebar() {
  isSidebarCollapsed.value = !isSidebarCollapsed.value;
}

// 监听 Tab 键切换侧边栏
function handleKeyDown(e: KeyboardEvent) {
  if (e.key === "Tab" && !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey) {
    // 检查是否在输入框中
    const target = e.target as HTMLElement;
    if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") {
      return;
    }
    e.preventDefault();
    toggleSidebar();
  }
}

onMounted(() => {
  window.addEventListener("keydown", handleKeyDown);
});

onUnmounted(() => {
  window.removeEventListener("keydown", handleKeyDown);
});

const activeSegment = computed<Segment | undefined>(() =>
  project.value.segments?.find((s) => s.id === selectedSegmentId.value),
);

const isShowingAll = computed(() => selectedSegmentId.value === "all");
const segments = computed(() =>
  isShowingAll.value ? project.value.segments : activeSegment.value ? [activeSegment.value] : [],
);

// 文稿统计
const characterCount = computed(() =>
  segments.value.reduce((total, seg) => total + seg.manuscript.replace(/\s/g, "").length, 0),
);

const totalParagraphs = computed(() =>
  segments.value.reduce(
    (total, seg) => total + seg.manuscript.split("\n").filter((line) => line.trim() !== "").length,
    0,
  ),
);

// 分镜数据
const allShots = computed(() => segments.value.flatMap((seg) => seg.shots || []));
const filteredShots = computed(() =>
  filterType.value === "全部" ? allShots.value : allShots.value.filter((s) => s.type.includes(filterType.value)),
);

// 根据组合模式分组镜头
const groupedShots = computed(() => {
  const shots = filteredShots.value;
  const groups: Shot[][] = [];

  // 单图模式不分组
  if (gridMode.value === GridMode.SINGLE) {
    return shots.map((shot) => [shot]);
  }

  // 多图模式根据 gridMode 分组
  let groupSize = 4;
  if (gridMode.value === GridMode.GRID_3X3) {
    groupSize = 9;
  }

  for (let i = 0; i < shots.length; i += groupSize) {
    groups.push(shots.slice(i, i + groupSize));
  }

  return groups;
});

function getLines(text: string): string[] {
  return text.split("\n").filter((line) => line.trim() !== "");
}

function getSegmentShots(seg: Segment): Shot[] {
  return filterType.value === "全部" ? seg.shots : seg.shots.filter((s) => s.type.includes(filterType.value));
}

function getSegmentGroupedShots(seg: Segment): Shot[][] {
  const shots = getSegmentShots(seg);
  const groups: Shot[][] = [];

  // 单图模式不分组
  if (gridMode.value === GridMode.SINGLE) {
    return shots.map((shot) => [shot]);
  }

  // 多图模式根据 gridMode 分组
  let groupSize = 4;
  if (gridMode.value === GridMode.GRID_3X3) {
    groupSize = 9;
  }

  for (let i = 0; i < shots.length; i += groupSize) {
    groups.push(shots.slice(i, i + groupSize));
  }

  return groups;
}
</script>
