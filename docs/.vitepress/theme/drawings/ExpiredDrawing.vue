<script setup lang="ts">
import MascotIcon from '../MascotIcon.vue';
import Callout from './Callout.vue';
import LmsFrame from './LmsFrame.vue';
import { useDrawingMessages } from './useDrawingMessages';

const msg = useDrawingMessages();
</script>

<template>
  <LmsFrame :label="msg.expired.label">
    <MascotIcon class="launcher" :size="56" />
    <div class="notice">
      <span class="toast">
        <b class="tag">{{ msg.expired.tag }}</b>
        <span>{{ msg.expired.text }}</span>
        <b class="action">{{ msg.expired.action }}</b>
      </span>
      <Callout class="tip wide" point="right">{{ msg.expired.callout }}</Callout>
      <Callout class="tip narrow" point="down">{{ msg.expired.callout }}</Callout>
    </div>
  </LmsFrame>
</template>

<style scoped>
.launcher {
  position: absolute;
  right: 16px;
  bottom: 16px;
  box-shadow: 0 4px 12px rgba(38, 33, 28, 0.3);
}

.notice {
  position: absolute;
  right: 16px;
  bottom: 84px;
  display: flex;
  flex-direction: row-reverse;
  align-items: center;
  gap: 14px;
}

.toast {
  display: flex;
  align-items: stretch;
  height: 40px;
  background: #26211c;
  color: #fff;
  font-size: 13px;
  white-space: nowrap;
}

.toast > * {
  display: flex;
  align-items: center;
  padding: 0 11px;
}

.tag {
  background: #7b2f31;
}

.action {
  padding-left: 0;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.narrow {
  display: none;
}

/* 알림 옆에 말풍선 자리가 없으면 위에 둔다 */
@container (max-width: 479px) {
  .notice {
    flex-direction: column-reverse;
    align-items: flex-end;
  }

  .wide {
    display: none;
  }

  .narrow {
    display: inline-flex;
  }
}
</style>
