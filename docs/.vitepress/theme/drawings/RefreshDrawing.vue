<script setup lang="ts">
import './drawings.css';

import Callout from './Callout.vue';
import { useDrawingMessages } from './useDrawingMessages';

const msg = useDrawingMessages();
const ROW_WIDTHS = [130, 160, 110];
</script>

<template>
  <div class="drawing wrap" role="img" :aria-label="msg.refresh.label">
    <div class="drawing-panel panel">
      <div class="head">
        <span class="drawing-bar" style="width: 74px" />
        <span class="icons">
          <svg class="drawing-icon faded" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="7" />
            <path d="M16 16l5 5" />
          </svg>
          <svg class="drawing-icon faded" viewBox="0 0 24 24"><path d="M4 7h16M7 12h10M10 17h4" /></svg>
          <svg class="drawing-icon" viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.5-5.8M20 4v5h-5" /></svg>
          <svg class="drawing-icon faded more" viewBox="0 0 24 24"><path d="M5 12h.01M12 12h.01M19 12h.01" /></svg>
        </span>
      </div>
      <div v-for="width in ROW_WIDTHS" :key="width" class="row">
        <span class="drawing-bar soft" style="width: 34px" />
        <span class="drawing-bar" :style="{ width: `${width}px` }" />
      </div>
    </div>
    <span class="anchor">
      <Callout point="up">{{ msg.refresh.callout }}</Callout>
    </span>
  </div>
</template>

<style scoped>
.wrap {
  max-width: 350px;
}

.panel {
  height: 222px;
}

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 52px;
  padding: 0 16px;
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

/* 새로고침 아이콘 중심(오른쪽에서 59px)에 말풍선 중심을 맞춘다 */
.anchor {
  position: absolute;
  top: 50px;
  right: 59px;
  transform: translateX(50%);
}
</style>
