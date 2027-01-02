<script setup lang="ts">
import { computed } from 'vue';
import { useData, withBase } from 'vitepress';

import { V5_PATH } from './links';
import { switchLangPath } from './paths';
import { siteMessages } from './siteMessages';
import { useDisclosureMenu } from './useDisclosureMenu';
import { useSiteLang } from './useSiteLang';

const { page } = useData();
const { siteLang } = useSiteLang();
const msg = computed(() => siteMessages[siteLang.value]);
const currentPage = computed(() => withBase(switchLangPath(page.value.relativePath, siteLang.value)));
const { open, root, trigger, onFocusout } = useDisclosureMenu();
</script>

<template>
  <div ref="root" class="menu" @focusout="onFocusout">
    <button
      ref="trigger"
      type="button"
      class="trigger"
      :aria-label="`${msg.version}: v6`"
      :aria-expanded="open"
      @click="open = !open"
    >
      <span class="tag">
        v6
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" /></svg>
      </span>
    </button>
    <ul v-show="open" class="list">
      <li>
        <a :href="currentPage" aria-current="true" @click="open = false">
          <span>v6</span><span class="note">{{ msg.newDesign }}</span>
        </a>
      </li>
      <li>
        <!-- target 이 있어야 VitePress 라우터가 가로채지 않고 전체 페이지를 새로 연다 -->
        <a :href="withBase(V5_PATH)" target="_self">
          <span>v5</span><span class="note">{{ msg.oldDesign }}</span>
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
  min-height: 44px;
}

.tag {
  display: flex;
  align-items: center;
  gap: 3px;
  height: 22px;
  padding: 0 5px 0 7px;
  background: #4a423a;
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  line-height: 1;
}

svg {
  width: 12px;
  height: 12px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.list {
  position: absolute;
  top: 48px;
  left: 0;
  z-index: 6;
  min-width: 200px;
  border: 1px solid var(--site-line-strong);
  background: var(--site-paper);
  color: var(--site-ink);
}

a {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 44px;
  padding: 0 14px;
  white-space: nowrap;
}

a[aria-current] {
  background: var(--site-soft);
  font-weight: 700;
}

.note {
  font-size: 14px;
}
</style>
