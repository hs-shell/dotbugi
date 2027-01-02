<script setup lang="ts">
import './drawings.css';

import { CONTACT_EMAIL } from '../links';
import Callout from './Callout.vue';
import { useDrawingMessages } from './useDrawingMessages';

const msg = useDrawingMessages();
</script>

<template>
  <div class="drawing drawing-side" role="img" :aria-label="msg.contact.label">
    <div class="drawing-panel panel">
      <div class="drawing-head">
        <svg class="drawing-icon" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg>
        {{ msg.settings }}
      </div>
      <div class="drawing-row">
        <span class="drawing-bar" style="width: 66px" />
        <span class="drawing-bar soft" style="width: 44px" />
      </div>
      <div class="drawing-row">
        <span class="drawing-bar" style="width: 120px" />
        <span class="drawing-bar soft" style="width: 44px" />
      </div>
      <div class="open">
        <div class="item">
          <b>{{ msg.contact.title }}</b>
          <span class="drawing-target chevron">
            <svg class="drawing-icon" viewBox="0 0 24 24"><path d="M6 15l6-6 6 6" /></svg>
            <Callout class="beside drawing-narrow" point="right">{{ msg.contact.title }}</Callout>
          </span>
        </div>
        <div class="item sub">
          <b>{{ msg.contact.kakao }}</b>
          <span class="drawing-muted">{{ msg.contact.newTab }}</span>
        </div>
        <div class="item sub">
          <b>{{ msg.contact.email }}</b>
          <span class="drawing-muted">{{ CONTACT_EMAIL }}</span>
        </div>
      </div>
      <div class="drawing-row">
        <span class="drawing-bar" style="width: 74px" />
        <span class="drawing-bar soft" style="width: 44px" />
      </div>
    </div>
    <Callout class="tip drawing-wide" point="left">{{ msg.contact.title }}</Callout>
  </div>
</template>

<style scoped>
.panel {
  height: 324px;
}

.open {
  padding-bottom: 8px;
  border-top: 1px solid #d8d2ca;
}

.item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  height: 44px;
  padding: 0 16px;
}

.sub {
  height: 40px;
  padding-left: 28px;
}

.tip {
  position: absolute;
  top: 149px;
  left: 366px;
}

.chevron {
  display: flex;
}

.beside {
  position: absolute;
  top: -7px;
  right: calc(100% + 14px);
}
</style>
