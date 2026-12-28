<script setup lang="ts">
import MascotIcon from '../MascotIcon.vue';
import Callout from './Callout.vue';
import LmsFrame from './LmsFrame.vue';
import { useDrawingMessages } from './useDrawingMessages';

const msg = useDrawingMessages();
</script>

<template>
  <LmsFrame :label="msg.launcher.label">
    <MascotIcon class="launcher" :size="56" />
    <Callout class="tip" point="right">{{ msg.launcher.callout }}</Callout>
  </LmsFrame>
</template>

<style scoped>
.launcher {
  position: absolute;
  right: 16px;
  bottom: 16px;
  box-shadow: 0 4px 12px rgba(38, 33, 28, 0.3);
}

.tip {
  position: absolute;
  right: 86px;
  bottom: 29px;
}
</style>
