<script setup lang="ts">
import './drawings.css';

import { LANGUAGES } from '../paths';
import { useSiteLang } from '../useSiteLang';
import Callout from './Callout.vue';
import { useDrawingMessages } from './useDrawingMessages';

const { siteLang } = useSiteLang();
const msg = useDrawingMessages();
</script>

<template>
  <div class="drawing" role="img" :aria-label="msg.language.label">
    <div class="drawing-panel panel">
      <div class="drawing-head">
        <svg class="drawing-icon" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg>
        {{ msg.settings }}
      </div>
      <div class="drawing-row">
        <span class="drawing-bar" style="width: 120px" />
        <span class="drawing-bar soft" style="width: 44px" />
      </div>
      <div class="drawing-row current">
        <b>{{ msg.language.row }}</b>
        <Callout point="left">{{ msg.language.callout }}</Callout>
        <span class="value drawing-muted">
          {{ msg.language.value }}
          <svg class="drawing-icon" viewBox="0 0 24 24"><path d="M6 15l6-6 6 6" /></svg>
        </span>
      </div>
      <div class="options">
        <span v-for="item in LANGUAGES" :key="item.lang" :class="{ selected: item.lang === siteLang }">
          {{ item.name }}
        </span>
      </div>
      <div class="drawing-row">
        <span class="drawing-bar" style="width: 90px" />
        <span class="drawing-bar soft" style="width: 16px" />
      </div>
      <div class="drawing-row">
        <span class="drawing-bar" style="width: 74px" />
        <span class="drawing-bar soft" style="width: 16px" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.panel {
  height: 326px;
}

.current {
  justify-content: flex-start;
}

.value {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-left: auto;
}

.options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  padding: 0 16px 14px;
}

.options span {
  display: flex;
  align-items: center;
  height: 36px;
  padding: 0 10px;
  border: 1px solid #857c73;
}

.options .selected {
  border-color: #7b2f31;
  background: #7b2f31;
  color: #fff;
  font-weight: 700;
}
</style>
