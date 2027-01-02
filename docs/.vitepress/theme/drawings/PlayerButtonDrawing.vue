<script setup lang="ts">
import Callout from './Callout.vue';
import LmsFrame from './LmsFrame.vue';
import { useDrawingMessages } from './useDrawingMessages';

const msg = useDrawingMessages();
</script>

<template>
  <LmsFrame :label="msg.player.label">
    <!-- 버튼 폭이 언어마다 달라 말풍선을 버튼 뒤에 이어 배치한다 -->
    <span class="row">
      <span class="button">
        <span>{{ msg.player.chip }}</span>
        <span class="count">{{ msg.player.count }}</span>
      </span>
      <Callout point="left">{{ msg.player.callout }}</Callout>
    </span>
  </LmsFrame>
</template>

<style scoped>
.row {
  position: absolute;
  top: 202px;
  left: 0;
  display: flex;
  align-items: center;
  gap: 16px;
}

.button {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-width: 168px;
  height: 42px;
  padding: 0 10px;
  background-color: #8a7558;
  background-image:
    repeating-linear-gradient(0deg, rgba(38, 33, 28, 0.55) 0 4.2px, transparent 4.2px 21px),
    repeating-linear-gradient(90deg, rgba(38, 33, 28, 0.55) 0 4.2px, transparent 4.2px 21px);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
}

.button span {
  padding: 5px 6px 4px;
  background: #26211c;
}

.button .count {
  background: #fff;
  color: #26211c;
}
</style>
