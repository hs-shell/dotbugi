<script setup lang="ts">
/** 말풍선 화살표가 가리키는 방향 */
defineProps<{ point: 'left' | 'right' | 'up' | 'down' }>();
</script>

<template>
  <span class="callout" :class="point"><slot /></span>
</template>

<style scoped>
.callout {
  position: relative;
  display: inline-flex;
  align-items: center;
  height: 30px;
  padding: 0 11px;
  background: #7b2f31;
  color: #fff;
  font-size: 14px;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
}

.callout::before {
  position: absolute;
  width: 0;
  height: 0;
  border: 7px solid transparent;
  content: '';
}

.left::before {
  top: 8px;
  right: 100%;
  border-right: 8px solid #7b2f31;
  border-left-width: 0;
}

.right::before {
  top: 8px;
  left: 100%;
  border-right-width: 0;
  border-left: 8px solid #7b2f31;
}

.up::before {
  bottom: 100%;
  left: calc(50% - 7px);
  border-top-width: 0;
  border-bottom: 8px solid #7b2f31;
}

.down::before {
  top: 100%;
  left: calc(100% - 34px);
  border-top: 8px solid #7b2f31;
  border-bottom-width: 0;
}
</style>
