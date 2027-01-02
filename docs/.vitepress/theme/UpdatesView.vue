<script setup lang="ts">
import { computed } from 'vue';

import { data } from './changelog.data';
import { formatDate } from './formatDate';
import { LANGUAGES } from './paths';
import { RELEASE_DATES } from './releaseDates';
import { siteMessages } from './siteMessages';
import { useSiteLang } from './useSiteLang';

const { siteLang } = useSiteLang();
const msg = computed(() => siteMessages[siteLang.value]);
const releases = computed(() => data[LANGUAGES.find((item) => item.lang === siteLang.value)!.prefix]);
const latest = computed(() => releases.value[0]);
</script>

<template>
  <div class="site-plaid site-section">
    <div class="site-inner band">
      <div class="panel">
        <h1>
          {{ msg.updateTitle.replace('{version}', latest.version) }}
          <span class="badge">{{ msg.latest }}</span>
        </h1>
        <p>{{ latest.items[0] }}</p>
      </div>
    </div>
  </div>

  <div class="site-section">
    <div class="site-inner list">
      <h2>{{ msg.updates }}</h2>
      <section v-for="release in releases" :key="release.version">
        <div>
          <h3 :id="release.version">{{ release.version }}</h3>
          <time v-if="RELEASE_DATES[release.version]" :datetime="RELEASE_DATES[release.version]">
            {{ formatDate(RELEASE_DATES[release.version], siteLang) }}
          </time>
        </div>
        <ul>
          <li v-for="item in release.items" :key="item">{{ item }}</li>
        </ul>
      </section>
    </div>
  </div>
</template>

<style scoped>
.band {
  padding: 52px 0;
}

.panel {
  max-width: 760px;
  padding: 32px clamp(22px, 3vw, 40px) 36px;
  background: var(--site-paper);
  color: var(--site-ink);
}

h1,
h2,
h3 {
  font-family: var(--site-heading-font);
  font-weight: var(--site-heading-weight);
  line-height: 1.3;
}

h1 {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 14px;
  margin-bottom: 16px;
  font-size: clamp(30px, 4vw, 40px);
  line-height: 1.2;
}

.badge {
  padding: 5px 7px;
  background: #7b2f31;
  color: #fff;
  font-family: var(--vp-font-family-base);
  font-size: 13px;
  font-weight: 700;
  line-height: 1;
}

.panel p {
  font-size: 18px;
}

.list {
  padding: 56px 0 88px;
}

h2 {
  margin-bottom: 20px;
  font-size: 29px;
}

h3 {
  font-size: 29px;
}

section {
  display: grid;
  grid-template-columns: 240px minmax(0, 780px);
  gap: 16px 48px;
  padding: 30px 0;
  border-top: 1px solid var(--site-line-strong);
}

time {
  display: block;
  margin-top: 8px;
  color: var(--site-muted);
  font-size: 14px;
}

ul {
  padding-left: 20px;
  list-style: disc;
}

li {
  padding: 3px 0;
}

@media (max-width: 719px) {
  section {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
