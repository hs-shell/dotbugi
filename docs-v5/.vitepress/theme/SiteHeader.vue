<script setup lang="ts">
import { computed } from 'vue';
import { useData, withBase } from 'vitepress';

import DropdownMenu from './DropdownMenu.vue';
import { LANG_REDIRECT_KEY, htmlPath } from './links';

const { site, theme, page, localeIndex } = useData();

const prefix = computed(() => (localeIndex.value === 'root' ? '' : `/${localeIndex.value}`));
const isSection = (section: string) => page.value.relativePath.includes(`${section}/`);

// 모든 언어가 같은 페이지 구성을 가지므로 언어 접두어만 바꿔 같은 페이지로 보낸다
const languages = computed(() => {
  const path = `/${page.value.relativePath}`
    .slice(prefix.value.length)
    .replace(/index\.md$/, '')
    .replace(/\.md$/, '');
  return Object.entries(site.value.locales).map(([key, locale]) => ({
    text: locale.label as string,
    lang: locale.lang,
    href: withBase(htmlPath(`${key === 'root' ? '' : `/${key}`}${path}`)),
    current: key === localeIndex.value,
  }));
});

const currentLanguage = computed(() => languages.value.find((language) => language.current)?.text);
const rememberLanguage = () => sessionStorage.setItem(LANG_REDIRECT_KEY, '1');
</script>

<template>
  <header class="v5-gutter v5-header">
    <nav class="v5-wrap" :aria-label="theme.labels.mainMenu">
      <div class="v5-brand">
        <a class="v5-home" :href="withBase(`${prefix}/`)">
          <img :src="withBase('/images/mascot.png')" alt="" width="26" height="26" />
          돋부기
        </a>
        <DropdownMenu class="v5-version" :label="theme.labels.version" :items="theme.versions">
          <span class="v5-tag">
            v5
            <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M6 9l6 6 6-6" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>
        </DropdownMenu>
        <span class="v5-divider" />
        <a class="v5-github" href="https://github.com/hs-shell/dotboogi" aria-label="GitHub">
          <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="currentColor">
            <path
              d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.6-1.4-1.4-1.8-1.4-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.9 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.7 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3"
            />
          </svg>
        </a>
      </div>
      <div class="v5-menu">
        <a
          v-for="item in theme.nav"
          :key="item.link"
          :href="withBase(htmlPath(item.link))"
          :class="{ 'is-active': isSection(item.section) }"
        >
          {{ item.text }}
        </a>
        <DropdownMenu
          class="v5-language"
          :label="`${theme.labels.language}: ${currentLanguage}`"
          :items="languages"
          @select="rememberLanguage"
        >
          <span class="v5-language-name">{{ currentLanguage }}</span>
          <svg class="v5-globe" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8" />
            <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" stroke="currentColor" stroke-width="1.8" />
          </svg>
        </DropdownMenu>
      </div>
    </nav>
  </header>
</template>
