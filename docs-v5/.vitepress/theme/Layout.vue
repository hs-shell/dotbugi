<script setup lang="ts">
import { computed } from 'vue';
import { Content, useData } from 'vitepress';
import DefaultTheme from 'vitepress/theme';

import HomeHero from './HomeHero.vue';
import SideNav from './SideNav.vue';
import SiteFooter from './SiteFooter.vue';
import SiteHeader from './SiteHeader.vue';

const { page, frontmatter, theme } = useData();
const isHome = computed(() => frontmatter.value.layout === 'home');
const isGuide = computed(() => /(^|\/)guide\//.test(page.value.relativePath));
</script>

<template>
  <div class="v5">
    <SiteHeader />
    <DefaultTheme.NotFound v-if="page.isNotFound" />
    <template v-else>
      <HomeHero v-if="isHome" />
      <div class="v5-gutter">
        <div class="v5-wrap v5-columns">
          <SideNav v-if="isHome" :items="frontmatter.toc" :label="frontmatter.tocLabel" />
          <SideNav v-else-if="isGuide" :items="theme.sidebar" :label="theme.labels.guide" />
          <main class="v5-main">
            <Content class="vp-doc" />
          </main>
        </div>
      </div>
    </template>
    <SiteFooter />
  </div>
</template>
