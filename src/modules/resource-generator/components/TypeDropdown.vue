<template>
  <div ref="triggerRef" class="relative">
    <button
      class="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 font-medium text-cyan-500 transition-all hover:bg-slate-50"
      @click="handleToggle"
    >
      <component :is="currentType.icon" class="size-5" />
      <span>{{ currentType.label }}</span>
      <ArrowDropDownOutlined class="size-5 text-slate-400 transition-transform" :class="{ 'rotate-180': isOpen }" />
    </button>

    <Teleport to="body">
      <Transition name="dropdown">
        <div
          v-if="isOpen"
          ref="dropdownRef"
          class="fixed z-9999 w-48 rounded-2xl border border-slate-100 bg-white p-2 shadow"
          :style="dropdownStyle"
        >
          <div class="mb-1 px-3 py-1 text-[10px] text-slate-400">创作类型</div>
          <div
            v-for="item in types"
            :key="item.id"
            class="flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 transition-colors"
            :class="currentType.id === item.id ? 'bg-slate-50' : 'hover:bg-slate-50'"
            @click="handleSelect(item)"
          >
            <div class="flex items-center gap-3">
              <component :is="item.icon" class="size-5 text-slate-600" />
              <span class="text-sm font-medium text-slate-700">{{ item.label }}</span>
            </div>
            <CheckOutlined v-if="currentType.id === item.id" class="size-4 text-slate-400" />
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick, onMounted, onUnmounted } from "vue";
import { ArrowDropDownOutlined, CheckOutlined } from "@vicons/material";
import type { CreationTypeConfig } from "../composables/useGeneratorConfig";

interface Props {
  types: CreationTypeConfig[];
  currentType: CreationTypeConfig;
  isOpen: boolean;
}

interface Emits {
  (e: "toggle"): void;
  (e: "select", type: CreationTypeConfig): void;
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

  const viewportWidth = window.innerWidth;

  if (left + dropdownRect.width > viewportWidth) {
    left = viewportWidth - dropdownRect.width - 8;
  }
  if (left < 8) {
    left = 8;
  }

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

function handleSelect(item: CreationTypeConfig) {
  emit("select", item);
  emit("toggle");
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
