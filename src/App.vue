<template>
  <RouterView />
  <GlobalDialog />
  <GlobalToast />
</template>

<script setup lang="ts">
import { RouterView } from "vue-router";
import GlobalDialog from "@/components/GlobalDialog.vue";
import GlobalToast from "@/components/GlobalToast.vue";
import { useMagicKeys, whenever } from "@vueuse/core";

// 监听 ctrl + shift + q 进入debugger
const keys = useMagicKeys();
whenever(keys["Ctrl+Shift+Q"]!, () => {
  setTimeout(() => {
    debugger;
  }, 2000);
});
</script>
