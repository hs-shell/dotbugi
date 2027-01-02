<script setup lang="ts">
import './drawings.css';

import { computed } from 'vue';

import Callout from './Callout.vue';
import { useDrawingMessages } from './useDrawingMessages';

const props = defineProps<{ target: 'settings' | 'sync' }>();
const msg = useDrawingMessages();
const isSync = computed(() => props.target === 'sync');
const ROW_WIDTHS = [130, 160, 110, 144];
</script>

<template>
  <div
    class="drawing"
    :class="{ 'drawing-side': isSync }"
    role="img"
    :aria-label="isSync ? msg.syncMenu.label : msg.settingsMenu.label"
  >
    <div class="drawing-panel" :class="target">
      <div class="head">
        <span class="drawing-bar" style="width: 74px" />
        <span class="icons">
          <svg class="drawing-icon faded" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="7" />
            <path d="M16 16l5 5" />
          </svg>
          <svg class="drawing-icon faded" viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.5-5.8M20 4v5h-5" /></svg>
          <svg class="drawing-icon more" viewBox="0 0 24 24"><path d="M5 12h.01M12 12h.01M19 12h.01" /></svg>
        </span>
      </div>
      <div v-for="width in ROW_WIDTHS" :key="width" class="row">
        <span class="drawing-bar soft" style="width: 34px" />
        <span class="drawing-bar" :style="{ width: `${width}px` }" />
      </div>
      <div class="drawing-menu">
        <template v-if="isSync">
          <div class="drawing-target">
            {{ msg.syncMenu.item }}
            <Callout class="beside drawing-narrow" point="right">{{ msg.syncMenu.item }}</Callout>
          </div>
          <div class="drawing-muted">{{ msg.settings }}</div>
        </template>
        <template v-else>
          <div><span class="drawing-bar" style="width: 92px" /></div>
          <div class="drawing-target">
            {{ msg.settings }}
            <Callout class="beside" point="right">{{ msg.settingsMenu.callout }}</Callout>
          </div>
        </template>
      </div>
    </div>
    <Callout v-if="isSync" class="sync-tip drawing-wide" point="left">{{ msg.syncMenu.item }}</Callout>
  </div>
</template>

<style scoped>
.settings {
  height: 326px;
}

.sync {
  height: 280px;
}

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 52px;
  padding: 0 22px 0 16px;
  border-bottom: 1px solid #d8d2ca;
}

.icons {
  display: flex;
  gap: 16px;
}

.more {
  stroke-width: 3.5;
}

.row {
  display: flex;
  align-items: center;
  gap: 14px;
  height: 56px;
  padding: 0 16px;
}

.beside {
  position: absolute;
  top: 6px;
  right: calc(100% + 14px);
}

.sync-tip {
  position: absolute;
  top: 53px;
  left: 366px;
}
</style>
