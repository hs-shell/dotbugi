<script setup lang="ts">
import { computed } from 'vue';
import { useData } from 'vitepress';

import { stripLocale } from './paths';
import { useSiteLang } from './useSiteLang';

defineProps<{ title: string; navLabel: string; tabs: { path: string; label: string }[] }>();

const { page } = useData();
const { pageLink } = useSiteLang();
const current = computed(() => `/${stripLocale(page.value.relativePath).replace(/\.md$/, '')}`);
</script>

<template>
  <div class="site-plaid site-section">
    <div class="site-inner band">
      <h1>{{ title }}</h1>
      <nav :aria-label="navLabel">
        <a
          v-for="tab in tabs"
          :key="tab.path"
          :href="pageLink(tab.path)"
          :aria-current="current === tab.path ? 'page' : undefined"
        >
          {{ tab.label }}
        </a>
      </nav>
    </div>
  </div>
</template>

<style scoped>
.band {
  padding-top: 52px;
}

h1 {
  display: inline-block;
  margin-bottom: 40px;
  padding: 16px 28px;
  background: var(--site-paper);
  color: var(--site-ink);
  font-family: var(--site-heading-font);
  font-size: 46px;
  font-weight: var(--site-heading-weight);
  line-height: 1.2;
}

nav {
  display: flex;
  flex-wrap: wrap;
  font-size: 16px;
}

a {
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 0 16px;
  background: var(--site-paper);
  color: var(--site-ink);
}

a[aria-current] {
  background: var(--site-ink);
  color: var(--site-paper);
  font-weight: 700;
}
</style>
