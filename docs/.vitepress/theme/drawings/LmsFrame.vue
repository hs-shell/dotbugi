<script setup lang="ts">
import './drawings.css';

defineProps<{ label: string }>();

const MENU_WIDTHS = [72, 84, 58, 78, 66];
const CARD_WIDTHS = [150, 120, 170];
const ASIDE_WIDTHS = [84, 100, 72];
</script>

<template>
  <div class="drawing lms" role="img" :aria-label="label">
    <div class="top"><span /></div>
    <div class="menu">
      <span v-for="width in MENU_WIDTHS" :key="width" :style="{ width: `${width}px` }" />
    </div>
    <div class="body">
      <span class="heading" />
      <div v-for="width in CARD_WIDTHS" :key="width" class="card">
        <span :style="{ width: `${width}px` }" />
        <span />
      </div>
    </div>
    <div class="aside">
      <span v-for="width in ASIDE_WIDTHS" :key="width" :style="{ width: `${width}px` }" />
    </div>
    <slot />
  </div>
</template>

<style scoped>
.lms {
  container-type: inline-size;
  display: grid;
  grid-template-columns: minmax(0, 168fr) minmax(0, 294fr) minmax(0, 138fr);
  grid-template-rows: 36px 1fr;
  width: 600px;
  max-width: 100%;
  height: 340px;
  overflow: hidden;
  border: 1px solid #26211c;
  background: #f7f4f0;
}

span {
  display: block;
  max-width: 100%;
  height: 8px;
}

.top {
  grid-column: 1 / -1;
  padding: 13px 16px;
  background: #cfc8be;
}

.top span {
  width: 64px;
  height: 10px;
  background: #fff;
}

.menu {
  padding: 22px 16px;
  background: #ded8cf;
}

.menu span {
  margin-bottom: 20px;
  background: #b8afa4;
}

.body {
  padding: 22px;
}

.heading {
  width: 110px;
  height: 12px;
  margin-bottom: 16px;
  background: #cfc8be;
}

.card {
  height: 44px;
  margin-bottom: 12px;
  padding: 14px 14px 0;
  background: #fff;
}

.card span:first-child {
  margin-bottom: 6px;
  background: #d8d2ca;
}

.card span:last-child {
  width: 70px;
  height: 6px;
  background: #e6e0d8;
}

.aside {
  padding: 22px 14px;
  background: #fff;
}

.aside span {
  margin-bottom: 22px;
  background: #d8d2ca;
}
</style>
