<script setup lang="ts">
import { computed } from 'vue';

import { FOOTER_PATHS } from './paths';
import { siteMessages } from './siteMessages';
import { useSiteLang } from './useSiteLang';

const { siteLang, pageLink } = useSiteLang();
const msg = computed(() => siteMessages[siteLang.value]);
</script>

<template>
  <footer class="site-footer site-section">
    <div class="site-inner">
      <a v-for="(path, key) in FOOTER_PATHS" :key="key" :href="pageLink(path)">{{ msg.footer[key] }}</a>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  border-top: 1px solid #6b6259;
  background: #26211c;
  color: #fff;
}

.site-inner {
  display: flex;
  flex-wrap: wrap;
  gap: 0 24px;
  padding: 20px 0;
  font-size: 14px;
}

a {
  display: flex;
  align-items: center;
  min-height: 44px;
}
</style>
