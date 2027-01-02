<script setup lang="ts">
import { computed } from 'vue';
import { useData } from 'vitepress';

import { GUIDE_PAGES, guidePath, stripLocale } from './paths';
import { siteMessages } from './siteMessages';
import { useSiteLang } from './useSiteLang';

const { page } = useData();
const { siteLang, pageLink } = useSiteLang();
const msg = computed(() => siteMessages[siteLang.value]);
const current = computed(() => stripLocale(page.value.relativePath));
</script>

<template>
  <div class="site-plaid site-section">
    <div class="site-inner band">
      <h1>{{ msg.guide }}</h1>
      <nav :aria-label="msg.tabsNav">
        <a
          v-for="key in GUIDE_PAGES"
          :key="key"
          :href="pageLink(guidePath(key))"
          :aria-current="current === `guide/${key}.md` ? 'page' : undefined"
        >
          {{ msg.tabs[key] }}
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
