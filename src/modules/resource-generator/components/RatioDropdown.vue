<template>
  <div ref="triggerRef" class="relative">
    <button
      class="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 font-medium text-slate-900 transition-all hover:bg-slate-50"
      @click="handleToggle"
    >
      <AspectRatioOutlined class="size-5 text-slate-700" />
      <span>{{ currentRatio?.label || "选择比例" }}</span>
      <template v-if="showResolution && currentRes">
        <span class="mx-1 text-slate-300">|</span>
        <span class="font-normal text-slate-700">{{ currentRes.label }}</span>
      </template>
    </button>

    <Teleport to="body">
      <Transition name="dropdown">
        <div
          v-if="isOpen"
          ref="dropdownRef"
          class="fixed z-9999 flex w-90 flex-col gap-4 rounded-xl border border-slate-100 bg-white p-4 shadow"
          :style="dropdownStyle"
        >
          <!-- 比例选择 -->
          <div v-if="ratios.length > 0" class="">
            <div class="mb-2 text-xs text-slate-400">选择比例</div>
            <div class="grid grid-cols-9 gap-1">
              <div
                v-for="r in ratios"
                :key="r.id"
                class="group flex cursor-pointer flex-col items-center gap-1.5 p-1"
                @click="handleSelectRatio(r)"
              >
                <div
                  class="flex size-7 h-9 items-center justify-center rounded-md border-2 transition-all"
                  :class="
                    currentRatio?.id === r.id
                      ? 'border-cyan-500 bg-cyan-50'
                      : 'border-slate-100 bg-slate-50 group-hover:border-slate-300'
                  "
                >
                  <div
                    class="border border-slate-400"
                    :style="{ borderRadius: '2px', width: r.vw, height: r.vh }"
                  ></div>
                </div>
                <span
                  class="text-[10px] text-slate-500"
                  :class="{ 'font-bold text-cyan-600': currentRatio?.id === r.id }"
                >
                  {{ r.id }}
                </span>
              </div>
            </div>
          </div>

          <!-- 分辨率选择 -->
          <div v-if="showResolution && resolutions && resolutions.length > 0 && currentRes">
            <div class="mb-2 text-xs text-slate-400">选择分辨率</div>
            <div class="flex gap-2 rounded-xl bg-slate-100 p-1">
              <button
                v-for="res in resolutions"
                :key="res.id"
                class="flex flex-1 items-center justify-center gap-1 rounded-lg px-4 py-1 text-sm font-medium transition-all"
                :class="
                  currentRes.id === res.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                "
                @click="handleSelectRes(res)"
              >
                {{ res.label }}
                <AddOutlined v-if="res.isPremium" class="size-3 text-cyan-400" />
              </button>
            </div>
          </div>

          <!-- 尺寸预览与自定义 -->
          <div v-if="showSize && customWidth && customHeight">
            <div class="mb-2 text-xs text-slate-400">尺寸</div>
            <div class="flex items-center gap-2">
              <div class="flex flex-1 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5">
                <span class="text-xs text-slate-500">W</span>
                <input
                  :value="customWidth"
                  type="number"
                  class="w-full min-w-0 border-none bg-transparent p-0 text-center text-sm font-medium text-slate-700 outline-none focus:ring-0 focus:outline-none"
                  @input="handleWidthChange"
                />
              </div>
              <LinkOutlined class="size-4 shrink-0 text-slate-300" />
              <div class="flex flex-1 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5">
                <span class="text-xs text-slate-500">H</span>
                <input
                  :value="customHeight"
                  type="number"
                  class="w-full min-w-0 border-none bg-transparent p-0 text-center text-sm font-medium text-slate-700 outline-none focus:ring-0 focus:outline-none"
                  @input="handleHeightChange"
                />
              </div>
              <span class="shrink-0 text-xs text-slate-500">PX</span>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick, onMounted, onUnmounted } from "vue";
import { AspectRatioOutlined, AddOutlined, LinkOutlined } from "@vicons/material";
import type { RatioConfig, ResolutionConfig } from "../composables/useGeneratorConfig";

interface Props {
  ratios: RatioConfig[];
  currentRatio: RatioConfig;
  resolutions?: ResolutionConfig[];
  currentRes?: ResolutionConfig;
  customWidth?: number;
  customHeight?: number;
  isOpen: boolean;
  showResolution?: boolean; // 是否显示分辨率选择
  showSize?: boolean; // 是否显示尺寸配置
}

interface Emits {
  (e: "toggle"): void;
  (e: "selectRatio", ratio: RatioConfig): void;
  (e: "selectRes", res: ResolutionConfig): void;
  (e: "updateWidth", width: number): void;
  (e: "updateHeight", height: number): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const triggerRef = ref<HTMLElement>();
const dropdownRef = ref<HTMLElement>();
const dropdownStyle = ref<Record<string, string>>({});

function handleToggle() {
  emit("toggle");
}

function updatePosition() {
  if (!triggerRef.value || !dropdownRef.value) return;

  const triggerRect = triggerRef.value.getBoundingClientRect();
  const dropdownRect = dropdownRef.value.getBoundingClientRect();

  let top = triggerRect.top - dropdownRect.height - 8;
  let left = triggerRect.left;

  // 确保下拉菜单不会超出视口
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;

  // 水平边界检查
  if (left + dropdownRect.width > viewportWidth) {
    left = viewportWidth - dropdownRect.width - 8;
  }
  if (left < 8) {
    left = 8;
  }

  // 垂直边界检查
  if (top < 8) {
    top = triggerRect.bottom + 8;
  }

  dropdownStyle.value = {
    top: `${top}px`,
    left: `${left}px`,
  };
}

function handleClickOutside(event: MouseEvent) {
  if (!props.isOpen) return;

  const target = event.target as Node;
  if (
    triggerRef.value &&
    !triggerRef.value.contains(target) &&
    dropdownRef.value &&
    !dropdownRef.value.contains(target)
  ) {
    emit("toggle");
  }
}

function handleScroll() {
  if (props.isOpen) {
    updatePosition();
  }
}

function handleResize() {
  if (props.isOpen) {
    updatePosition();
  }
}

function handleSelectRatio(ratio: RatioConfig) {
  emit("selectRatio", ratio);
}

function handleSelectRes(res: ResolutionConfig) {
  emit("selectRes", res);
}

function handleWidthChange(event: Event) {
  const target = event.target as HTMLInputElement;
  const value = parseInt(target.value);
  if (!isNaN(value) && value > 0) {
    emit("updateWidth", value);
  }
}

function handleHeightChange(event: Event) {
  const target = event.target as HTMLInputElement;
  const value = parseInt(target.value);
  if (!isNaN(value) && value > 0) {
    emit("updateHeight", value);
  }
}

watch(
  () => props.isOpen,
  (newVal) => {
    if (newVal) {
      nextTick(() => {
        updatePosition();
      });
    }
  },
);

onMounted(() => {
  document.addEventListener("click", handleClickOutside);
  window.addEventListener("scroll", handleScroll, true);
  window.addEventListener("resize", handleResize);
});

onUnmounted(() => {
  document.removeEventListener("click", handleClickOutside);
  window.removeEventListener("scroll", handleScroll, true);
  window.removeEventListener("resize", handleResize);
});
</script>

<style scoped>
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.15s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
