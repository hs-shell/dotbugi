<script setup lang="ts">
import { withBase } from 'vitepress';

import { MASCOT_IMAGE } from './links';

defineProps<{ size: number }>();
</script>

<template>
  <span class="mascot-icon" :style="{ '--size': `${size}px` }">
    <img :src="withBase(MASCOT_IMAGE)" alt="" />
  </span>
</template>

<style scoped>
.mascot-icon {
  position: relative;
  display: block;
  flex: none;
  width: var(--size);
  height: var(--size);
  overflow: hidden;
  border-radius: calc(var(--size) * 0.2);
  background-color: #8a7558;
  background-image:
    repeating-linear-gradient(
      0deg,
      rgba(38, 33, 28, 0.55) 0 calc(var(--size) * 0.07),
      transparent 0 calc(var(--size) * 0.34)
    ),
    repeating-linear-gradient(
      90deg,
      rgba(38, 33, 28, 0.55) 0 calc(var(--size) * 0.07),
      transparent 0 calc(var(--size) * 0.34)
    );
}

img {
  position: absolute;
  top: 4%;
  left: -6%;
  width: 112%;
  max-width: none;
}
</style>
