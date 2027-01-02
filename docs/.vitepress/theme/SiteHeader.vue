<script setup lang="ts">
import { computed } from 'vue';
import { useData, withBase } from 'vitepress';

import LanguageMenu from './LanguageMenu.vue';
import { GITHUB_URL } from './links';
import { guidePath, stripLocale, UPDATES_PATH } from './paths';
import { siteMessages } from './siteMessages';
import { useSiteLang } from './useSiteLang';
import VersionMenu from './VersionMenu.vue';

const { page } = useData();
const { siteLang, pageLink } = useSiteLang();
const msg = computed(() => siteMessages[siteLang.value]);
const section = computed(() => stripLocale(page.value.relativePath).split('/')[0]);
</script>

<template>
  <header class="site-header site-section">
    <nav class="site-inner" :aria-label="msg.mainNav">
      <div class="group start">
        <a class="brand" :href="pageLink('/')">
          <img :src="withBase('/favicon.png')" width="26" height="26" alt="" />
          <span>{{ msg.brand }}</span>
        </a>
        <VersionMenu />
        <span class="divider" aria-hidden="true" />
        <a class="github" :href="GITHUB_URL" aria-label="GitHub" title="GitHub">
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path
              d="M12 .297c-6.630 0-12 5.373-12 12 0 5.303 3.438 9.800 8.205 11.385.600.113.820-.258.820-.577 0-.285-.010-1.040-.015-2.040-3.338.724-4.042-1.610-4.042-1.610C4.422 18.070 3.633 17.700 3.633 17.700c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.070 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.760-1.605-2.665-.300-5.466-1.332-5.466-5.930 0-1.310.465-2.380 1.235-3.220-.135-.303-.540-1.523.105-3.176 0 0 1.005-.322 3.300 1.230.960-.267 1.980-.399 3-.405 1.020.006 2.040.138 3 .405 2.280-1.552 3.285-1.230 3.285-1.230.645 1.653.240 2.873.120 3.176.765.840 1.230 1.910 1.230 3.220 0 4.610-2.805 5.625-5.475 5.920.420.360.810 1.096.810 2.220 0 1.606-.015 2.896-.015 3.286 0 .315.210.690.825.570C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
            />
          </svg>
        </a>
      </div>
      <div class="group end">
        <a class="page" :href="pageLink(guidePath('basic'))" :aria-current="section === 'guide' ? 'page' : undefined">
          {{ msg.guide }}
        </a>
        <a class="page" :href="pageLink(UPDATES_PATH)" :aria-current="section === 'updates' ? 'page' : undefined">
          {{ msg.updates }}
        </a>
        <LanguageMenu />
      </div>
    </nav>
  </header>
</template>

<style scoped>
.site-header {
  position: relative;
  z-index: 20;
  background: #26211c;
  color: #fff;
  font-size: 15px;
}

nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0 24px;
  padding: 10px 0;
}

.group {
  display: flex;
  align-items: center;
}

.start {
  gap: 14px;
}

.end {
  gap: 0 24px;
  margin-left: auto;
}

.brand {
  display: flex;
  align-items: center;
  gap: 9px;
  min-height: 44px;
  margin-right: -4px;
  white-space: nowrap;
  font-size: 18px;
  font-weight: 700;
}

.divider {
  width: 1px;
  height: 18px;
  background: #857c73;
}

.github {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  min-height: 44px;
  margin: 0 -11px;
}

.github svg {
  width: 21px;
  height: 21px;
  fill: currentColor;
}

.page {
  white-space: nowrap;
  display: flex;
  align-items: center;
  min-height: 44px;
}

.page[aria-current] {
  font-weight: 700;
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 8px;
}

/* 한 줄에 들어가도록 좁은 화면에서는 구분선을 숨기고 간격을 줄인다 */
@media (max-width: 599px) {
  .site-header {
    font-size: 14px;
  }

  nav {
    gap: 0 8px;
  }

  .start {
    gap: 6px;
  }

  .end {
    gap: 0 10px;
  }

  .brand {
    gap: 6px;
  }

  .divider {
    display: none;
  }

  /* 구분선이 없어도 버전 태그와 아이콘이 붙지 않게 음수 여백을 줄인다 */
  .github {
    margin: 0 -10px;
  }
}
</style>
