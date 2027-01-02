<script setup lang="ts">
import './drawings.css';

import { computed } from 'vue';

import Callout from './Callout.vue';
import { useDrawingMessages } from './useDrawingMessages';

const props = defineProps<{ action: 'login' | 'logout' }>();
const msg = useDrawingMessages();
const text = computed(() => msg.value.calendar[props.action]);
</script>

<template>
  <div class="drawing drawing-side" role="img" :aria-label="msg.calendar[`${action}Label`]">
    <div class="drawing-panel panel">
      <div class="drawing-head">
        <svg class="drawing-icon" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg>
        {{ msg.settings }}
      </div>
      <div class="drawing-row">
        <span class="drawing-bar" style="width: 66px" />
        <span class="drawing-bar soft" style="width: 44px" />
      </div>
      <div class="drawing-row target">
        <b>{{ msg.calendar.row }}</b>
        <span class="drawing-target drawing-muted">
          {{ text }}
          <Callout class="below drawing-narrow" point="up">{{ text }}</Callout>
        </span>
      </div>
      <div class="drawing-row">
        <span class="drawing-bar" style="width: 74px" />
        <span class="drawing-bar soft" style="width: 44px" />
      </div>
      <div class="drawing-row">
        <span class="drawing-bar" style="width: 90px" />
        <span class="drawing-bar soft" style="width: 16px" />
      </div>
    </div>
    <Callout class="tip drawing-wide" point="left">{{ text }}</Callout>
  </div>
</template>

<style scoped>
.panel {
  height: 242px;
}

.target {
  height: 52px;
}

.tip {
  position: absolute;
  top: 109px;
  left: 366px;
}

.below {
  position: absolute;
  top: calc(100% + 12px);
  right: 0;
}
</style>
