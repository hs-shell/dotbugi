<script setup lang="ts">
import Callout from './Callout.vue';
import LmsFrame from './LmsFrame.vue';
import { useDrawingMessages } from './useDrawingMessages';

const msg = useDrawingMessages();
const TITLE_WIDTHS = [84, 104, 70, 92];
</script>

<template>
  <LmsFrame :label="msg.sidePanel.label">
    <div class="side">
      <Callout class="tip" point="right">{{ msg.sidePanel.callout }}</Callout>
      <span class="handle">
        <span class="word" :class="{ turned: msg.sidePanel.turned }">{{ msg.sidePanel.close }}</span>
      </span>
      <div class="panel">
        <div class="head"><span class="drawing-bar" style="width: 60px" /></div>
        <div v-for="width in TITLE_WIDTHS" :key="width" class="row">
          <span class="drawing-bar" :style="{ width: `${width}px` }" />
          <span class="drawing-bar soft" style="width: 48px" />
        </div>
      </div>
    </div>
  </LmsFrame>
</template>

<style scoped>
.side {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 200px;
}

.panel {
  height: 100%;
  border-left: 1px solid #26211c;
  background: #fff;
}

.head {
  padding: 20px 16px;
  border-bottom: 1px solid #d8d2ca;
}

.row {
  display: grid;
  gap: 8px;
  padding: 16px 16px 0;
}

.handle {
  position: absolute;
  top: 122px;
  right: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 96px;
  background-color: #8a7558;
  background-image:
    repeating-linear-gradient(0deg, rgba(38, 33, 28, 0.55) 0 3.6px, transparent 3.6px 18px),
    repeating-linear-gradient(90deg, rgba(38, 33, 28, 0.55) 0 3.6px, transparent 3.6px 18px);
}

.word {
  padding: 8px 5px;
  background: #26211c;
  color: #fff;
  font-size: 14px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: 1px;
  white-space: nowrap;
  writing-mode: vertical-rl;
  text-orientation: upright;
}

.turned {
  text-orientation: sideways;
}

.tip {
  position: absolute;
  top: 155px;
  right: calc(100% + 50px);
}
</style>
