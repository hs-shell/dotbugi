<script setup lang="ts">
import { useData, withBase } from 'vitepress';

import { htmlPath } from './links';

defineProps<{ items: { text: string; link: string }[]; label: string }>();

const { page } = useData();

const isCurrent = (link: string) => `/${page.value.relativePath}` === `${link}.md`;
const href = (link: string) => (link.startsWith('#') ? link : withBase(htmlPath(link)));
</script>

<template>
  <nav class="v5-side" :aria-label="label">
    <a
      v-for="item in items"
      :key="item.link"
      :href="href(item.link)"
      :aria-current="isCurrent(item.link) ? 'page' : undefined"
    >
      {{ item.text }}
    </a>
  </nav>
</template>
