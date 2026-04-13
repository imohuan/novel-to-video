import { createRouter, createWebHashHistory } from "vue-router";
import type { RouteRecordRaw } from "vue-router";

const routes: RouteRecordRaw[] = [
  {
    path: "/",
    redirect: "/studio/projects",
  },
  {
    path: "/studio",
    name: "Studio",
    component: () => import("@/modules/studio/pages/StudioPage.vue"),
    redirect: "/studio/projects",
    children: [
      {
        path: "projects",
        name: "Projects",
        component: () => import("@/modules/projects/pages/ProjectsPage.vue"),
      },
      {
        path: "editor/:projectName",
        name: "Editor",
        component: () => import("@/modules/editor/pages/EditorPage.vue"),
      },
      {
        path: "characters",
        name: "Characters",
        component: () => import("@/modules/characters/pages/CharactersPage.vue"),
      },
      {
        path: "characters/:id",
        name: "CharacterGenerator",
        component: () => import("@/modules/characters/pages/CharacterGeneratorPage.vue"),
      },
      {
        path: "assets",
        name: "Assets",
        component: () => import("@/modules/assets/pages/AssetsPage.vue"),
      },
      {
        path: "settings",
        name: "Settings",
        component: () => import("@/modules/settings/pages/SettingsPage.vue"),
      },
      {
        path: "setup",
        name: "Setup",
        component: () => import("@/modules/setup/pages/SetupPage.vue"),
      },
      {
        path: "resource-generator",
        name: "ResourceGenerator",
        component: () => import("@/modules/resource-generator/pages/ResourceGeneratorPage.vue"),
      },
    ],
  },
  {
    path: "/icons",
    name: "Icons",
    component: () => import("@/modules/icons/pages/IconsPage.vue"),
  },
  {
    path: "/test",
    name: "Test",
    component: () => import("@/modules/test/pages/TestPage.vue"),
  },
];

export const router = createRouter({
  history: createWebHashHistory(),
  routes,
});
