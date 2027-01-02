<script setup lang="ts">
import { useData, withBase } from 'vitepress';

import { htmlPath } from './links';

const { theme } = useData();
</script>

<template>
  <footer class="v5-gutter v5-footer">
    <div class="v5-wrap">
      <a v-for="item in theme.footerLinks" :key="item.link" :href="withBase(htmlPath(item.link))">{{ item.text }}</a>
    </div>
  </footer>
</template>
