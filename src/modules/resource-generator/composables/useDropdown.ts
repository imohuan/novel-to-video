import { ref } from "vue";

export type DropdownType = "type" | "model" | "ratio" | "resolution" | "duration" | string | null;

export function useDropdown() {
  const activeDropdown = ref<DropdownType>(null);

  function toggleDropdown(key: DropdownType) {
    activeDropdown.value = activeDropdown.value === key ? null : key;
  }

  function closeDropdown() {
    activeDropdown.value = null;
  }

  return {
    activeDropdown,
    toggleDropdown,
    closeDropdown,
  };
}
