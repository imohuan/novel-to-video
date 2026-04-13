<template>
  <Dropdown :placement="placement">
    <template #trigger="{ isOpen }">
      <button :class="triggerClass">
        <component v-if="icon && !iconHtml" :is="icon" :class="iconClass" />
        <div v-else-if="iconHtml" v-html="iconHtml" :class="iconClass"></div>
        <span>{{ label }}</span>
        <ArrowDropDownOutlined :class="[arrowClass, { 'rotate-180': isOpen }]" />
      </button>
    </template>

    <template #default="{ close }">
      <div :class="contentClass">
        <div v-if="title" class="mb-1 px-3 py-1 text-[10px] text-slate-400">{{ title }}</div>
        <div :class="listClass">
          <button
            v-for="item in items"
            :key="item.id"
            :class="[
              itemClass,
              {
                'bg-slate-100': currentValue === item.id,
              },
            ]"
            @click="handleSelect(item, close)"
          >
            <div class="flex items-center gap-3">
              <component v-if="item.icon && !item.iconHtml" :is="item.icon" :class="itemIconClass" />
              <div v-else-if="item.iconHtml" v-html="item.iconHtml" :class="itemIconClass"></div>
              <div>
                <div :class="itemLabelClass">{{ item.name || item.label }}</div>
                <div v-if="item.desc" class="text-xs text-slate-500">{{ item.desc }}</div>
              </div>
            </div>
            <CheckOutlined v-if="currentValue === item.id" class="size-4 text-blue-600" />
          </button>
        </div>
      </div>
    </template>
  </Dropdown>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { ArrowDropDownOutlined, CheckOutlined } from "@vicons/material";
import Dropdown from "@/components/Dropdown.vue";

interface DropdownItem {
  id: string;
  label: string;
  icon?: unknown;
  iconHtml?: string;
  desc?: string;
  [key: string]: any;
}

interface Props {
  items: DropdownItem[];
  currentValue: string;
  label?: string;
  title?: string;
  icon?: unknown;
  iconHtml?: string;
  placement?: "bottom-start" | "bottom-end" | "top-start" | "top-end";
  triggerClass?: string;
  iconClass?: string;
  arrowClass?: string;
  contentClass?: string;
  listClass?: string;
  itemClass?: string;
  itemIconClass?: string;
  itemLabelClass?: string;
}

interface Emits {
  (e: "select", item: DropdownItem): void;
}

const props = withDefaults(defineProps<Props>(), {
  placement: "top-start",
  triggerClass:
    "flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 hover:bg-slate-50",
  iconClass: "size-4",
  arrowClass: "size-4 transition-transform",
  contentClass: "w-48 p-2",
  listClass: "space-y-1",
  itemClass:
    "flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-slate-50 transition-colors text-left",
  itemIconClass: "size-5",
  itemLabelClass: "text-sm font-medium text-slate-700",
});

const emit = defineEmits<Emits>();

const currentItem = computed(() => {
  return props.items.find((item) => item.id === props.currentValue);
});

const label = computed(() => {
  if (props.label) return props.label;
  // 优先使用 name，然后是 label
  return currentItem.value?.name || currentItem.value?.label || "";
});

const icon = computed(() => {
  if (props.iconHtml || currentItem.value?.iconHtml) return null;
  return props.icon || currentItem.value?.icon;
});

const iconHtml = computed(() => {
  return props.iconHtml || currentItem.value?.iconHtml;
});

function handleSelect(item: DropdownItem, close: () => void) {
  emit("select", item);
  close();
}
</script>
