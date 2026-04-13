<template>
  <div ref="triggerRef" class="relative">
    <!-- 触发器插槽 -->
    <div @click="toggle">
      <slot name="trigger" :is-open="isOpen" />
    </div>

    <!-- 使用 teleport 将下拉菜单渲染到 body -->
    <Teleport to="body">
      <Transition name="dropdown">
        <div
          v-if="isOpen"
          ref="dropdownRef"
          class="fixed z-9999 rounded-xl border border-gray-200 bg-white shadow-xl"
          :style="dropdownStyle"
        >
          <slot :close="close" />
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from "vue";

interface Props {
  placement?: "bottom-start" | "bottom-end" | "top-start" | "top-end";
  offset?: number;
}

const props = withDefaults(defineProps<Props>(), {
  placement: "bottom-end",
  offset: 8,
});

const emit = defineEmits<{
  open: [];
  close: [];
}>();

const isOpen = ref(false);
const triggerRef = ref<HTMLElement>();
const dropdownRef = ref<HTMLElement>();
const dropdownStyle = ref<Record<string, string>>({});

function toggle() {
  if (isOpen.value) {
    close();
  } else {
    open();
  }
}

function open() {
  isOpen.value = true;
  emit("open");
  nextTick(() => {
    updatePosition();
  });
}

function close() {
  isOpen.value = false;
  emit("close");
}

function updatePosition() {
  if (!triggerRef.value || !dropdownRef.value) return;

  const triggerRect = triggerRef.value.getBoundingClientRect();
  const dropdownRect = dropdownRef.value.getBoundingClientRect();

  let top = 0;
  let left = 0;

  switch (props.placement) {
    case "bottom-start":
      top = triggerRect.bottom + props.offset;
      left = triggerRect.left;
      break;
    case "bottom-end":
      top = triggerRect.bottom + props.offset;
      left = triggerRect.right - dropdownRect.width;
      break;
    case "top-start":
      top = triggerRect.top - dropdownRect.height - props.offset;
      left = triggerRect.left;
      break;
    case "top-end":
      top = triggerRect.top - dropdownRect.height - props.offset;
      left = triggerRect.right - dropdownRect.width;
      break;
  }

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
  if (top + dropdownRect.height > viewportHeight) {
    top = triggerRect.top - dropdownRect.height - props.offset;
  }
  if (top < 8) {
    top = triggerRect.bottom + props.offset;
  }

  dropdownStyle.value = {
    top: `${top}px`,
    left: `${left}px`,
  };
}

function handleClickOutside(event: MouseEvent) {
  if (!isOpen.value) return;

  const target = event.target as Node;
  if (
    triggerRef.value &&
    !triggerRef.value.contains(target) &&
    dropdownRef.value &&
    !dropdownRef.value.contains(target)
  ) {
    close();
  }
}

function handleScroll() {
  if (isOpen.value) {
    updatePosition();
  }
}

function handleResize() {
  if (isOpen.value) {
    updatePosition();
  }
}

watch(isOpen, (newVal) => {
  if (newVal) {
    nextTick(() => {
      updatePosition();
    });
  }
});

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

defineExpose({
  open,
  close,
  toggle,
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

.dropdown-enter-to,
.dropdown-leave-from {
  opacity: 1;
  transform: translateY(0);
}
</style>
