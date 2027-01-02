<script setup lang="ts">
import { computed } from 'vue';
import { useData } from 'vitepress';

import AnnouncementBar from './AnnouncementBar.vue';
import { FOOTER_PATHS, GUIDE_PAGES, guidePath, LEGAL_PAGES, stripLocale } from './paths';
import SiteFooter from './SiteFooter.vue';
import SiteHeader from './SiteHeader.vue';
import { siteMessages } from './siteMessages';
import TabBand from './TabBand.vue';
import UpdatesView from './UpdatesView.vue';
import { useSiteLang } from './useSiteLang';
import WelcomeView from './WelcomeView.vue';

const { page, frontmatter } = useData();
const { siteLang, pageLink } = useSiteLang();
const msg = computed(() => siteMessages[siteLang.value]);

const view = computed(() => {
  if (page.value.isNotFound) return 'notFound';
  if (frontmatter.value.layout === 'home') return 'home';
  if (frontmatter.value.layout === 'welcome') return 'welcome';
  const section = stripLocale(page.value.relativePath).split('/')[0];
  return section === 'guide' || section === 'updates' ? section : 'legal';
});

const guideTabs = computed(() => GUIDE_PAGES.map((key) => ({ path: guidePath(key), label: msg.value.tabs[key] })));
const legalTabs = computed(() => LEGAL_PAGES.map((key) => ({ path: FOOTER_PATHS[key], label: msg.value.footer[key] })));
</script>

<template>
  <div class="site">
    <AnnouncementBar />
    <SiteHeader />
    <main class="site-main">
      <div v-if="view === 'notFound'" class="site-section site-doc">
        <div class="site-inner">
          <p>{{ msg.notFound }}</p>
          <p>
            <a class="site-link" :href="pageLink('/')">{{ msg.goHome }}</a>
          </p>
        </div>
      </div>
      <Content v-else-if="view === 'home'" />
      <template v-else-if="view === 'guide'">
        <TabBand :title="msg.guide" :nav-label="msg.tabsNav" :tabs="guideTabs" />
        <div class="site-section">
          <Content class="site-inner guide" />
        </div>
      </template>
      <UpdatesView v-else-if="view === 'updates'" />
      <WelcomeView v-else-if="view === 'welcome'" />
      <template v-else>
        <TabBand :title="frontmatter.title" :nav-label="msg.legalNav" :tabs="legalTabs" />
        <div class="site-section">
          <p v-if="frontmatter.effective" class="site-inner legal-date">
            {{ msg.effective }} {{ frontmatter.effective }}
          </p>
          <Content class="site-inner guide legal" />
        </div>
      </template>
    </main>
    <SiteFooter />
  </div>
</template>

<style scoped>
.site {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.site-main {
  flex: 1;
}

.site-doc {
  padding-top: 48px;
  padding-bottom: 72px;
}
</style>
