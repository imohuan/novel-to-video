<template>
  <StudioSettings />
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";
import { onKeyStroke } from "@vueuse/core";
import StudioSettings from "../components/StudioSettings.vue";

const router = useRouter();

onKeyStroke("Escape", () => {
  router.back();
});
</script>
