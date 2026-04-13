<template>
  <div class="grid grid-cols-4 gap-4">
    <div
      v-for="card in cards"
      :key="card.title"
      class="flex cursor-pointer items-center gap-4 rounded-3xl border border-slate-100 bg-white/60 p-4 transition-all hover:-translate-y-1 hover:bg-white hover:shadow-xl"
    >
      <div class="size-12 shrink-0 overflow-hidden rounded-2xl">
        <img :src="card.img" class="size-full object-cover" :alt="card.title" />
      </div>
      <div>
        <div class="text-sm font-bold text-slate-800">{{ card.title }}</div>
        <div class="text-[11px] text-slate-500">{{ card.desc }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const cards = [
  {
    title: "无限画布",
    desc: "灵感无界·自由创作",
    img: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&h=100&fit=crop",
  },
  {
    title: "视频生成",
    desc: "支持音画同出",
    img: "https://images.unsplash.com/photo-1626544823105-df93a58a7a67?w=100&h=100&fit=crop",
  },
  {
    title: "数字人",
    desc: "大师模式",
    img: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop",
  },
  {
    title: "动作模仿",
    desc: "响应更灵动",
    img: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
  },
];
</script>
