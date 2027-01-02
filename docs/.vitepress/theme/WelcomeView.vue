<script setup lang="ts">
import { computed } from 'vue';

import LauncherDrawing from './drawings/LauncherDrawing.vue';
import { LMS_URL } from './links';
import { guidePath } from './paths';
import { siteMessages } from './siteMessages';
import { useSiteLang } from './useSiteLang';
import { welcomeMessages } from './welcomeMessages';

const { siteLang, pageLink } = useSiteLang();
const msg = computed(() => welcomeMessages[siteLang.value]);
const links = computed(() => {
  const { tabs } = siteMessages[siteLang.value];
  return [
    { text: msg.value.guide, href: pageLink(guidePath('basic')) },
    { text: tabs.calendar, href: pageLink(guidePath('calendar')) },
    { text: tabs.faq, href: pageLink(guidePath('faq')) },
  ];
});
</script>

<template>
  <div class="site-plaid site-section">
    <div class="site-inner band">
      <div class="panel">
        <div class="intro">
          <h1>{{ msg.title }}</h1>
          <p>{{ msg.lead }}</p>
          <a class="open" :href="LMS_URL">{{ msg.openLms }}</a>
        </div>
        <div class="picture">
          <LauncherDrawing />
        </div>
      </div>
    </div>
  </div>

  <div class="site-section">
    <div class="site-inner links">
      <a v-for="link in links" :key="link.href" :href="link.href">{{ link.text }}</a>
    </div>
  </div>
</template>

<style scoped>
.band {
  padding-top: 64px;
  padding-bottom: 64px;
}

.panel {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 32px 44px;
  padding: clamp(28px, 4vw, 44px) clamp(20px, 3.5vw, 40px);
  background: var(--site-paper);
  color: var(--site-ink);
}

.intro {
  flex: 1 1 340px;
  min-width: 0;
}

h1 {
  font-family: var(--site-heading-font);
  font-size: clamp(36px, 4vw, 46px);
  font-weight: var(--site-heading-weight);
  line-height: 1.2;
}

p {
  margin: 14px 0 26px;
  font-size: 18px;
}

.open {
  display: inline-flex;
  align-items: center;
  min-height: 52px;
  padding: 0 26px;
  background: #7b2f31;
  color: #fff;
  font-weight: 700;
}

.picture {
  flex: 0 1 600px;
  min-width: 0;
}

.links {
  display: flex;
  flex-wrap: wrap;
  gap: 0 32px;
  padding-top: 28px;
  padding-bottom: 32px;
  font-size: 16px;
}

.links a {
  display: flex;
  align-items: center;
  min-height: 44px;
  text-decoration: underline;
  text-underline-offset: 4px;
}
</style>
