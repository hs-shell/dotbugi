<script setup lang="ts">
import { computed } from 'vue';
import { useData, withBase } from 'vitepress';

import { LANGUAGES, switchLangPath } from './paths';
import { siteMessages } from './siteMessages';
import { useDisclosureMenu } from './useDisclosureMenu';
import { useSiteLang } from './useSiteLang';

const { page } = useData();
const { siteLang } = useSiteLang();
const current = computed(() => LANGUAGES.find((item) => item.lang === siteLang.value)!);
const msg = computed(() => siteMessages[siteLang.value]);
const { open, root, trigger, onFocusout } = useDisclosureMenu();
</script>

<template>
  <div ref="root" class="menu" @focusout="onFocusout">
    <button
      ref="trigger"
      type="button"
      class="trigger"
      :aria-label="`${msg.language}: ${current.name}`"
      :aria-expanded="open"
      @click="open = !open"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18" />
      </svg>
      <span class="current">{{ current.code }}</span>
    </button>
    <ul v-show="open" class="list">
      <li v-for="item in LANGUAGES" :key="item.lang">
        <a
          :href="withBase(switchLangPath(page.relativePath, item.lang))"
          :lang="item.lang"
          :aria-current="item.lang === siteLang ? 'true' : undefined"
        >
          <span>{{ item.name }}</span
          ><span class="code">{{ item.code }}</span>
        </a>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.menu {
  position: relative;
}

.trigger {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  font-weight: 700;
}

svg {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
}

.list {
  position: absolute;
  top: 48px;
  right: 0;
  z-index: 6;
  width: 168px;
  border: 1px solid var(--site-line-strong);
  background: var(--site-paper);
  color: var(--site-ink);
}

a {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 44px;
  padding: 0 14px;
}

a[aria-current] {
  background: var(--site-soft);
  font-weight: 700;
}

.code {
  font-size: 13px;
}

@media (max-width: 599px) {
  .trigger {
    justify-content: center;
    min-width: 28px;
  }

  .current {
    display: none;
  }
}
</style>
