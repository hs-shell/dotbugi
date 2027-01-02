<script setup lang="ts">
import { computed } from 'vue';

import type { ScreenMessages } from './screenMessages';

/** undated: 기한 없는 강의를 켠 화면. 아니면 과목과 마감으로 거른 화면 */
const props = defineProps<{ msg: ScreenMessages; undated: boolean }>();

const groups = computed(() => {
  const { courses, filter, undated } = props.msg;
  const filtered = !props.undated;
  const off = (label: string) => ({ label, on: false });
  return [
    {
      name: filter.course,
      options: [
        off(courses.database),
        off(courses.structures),
        { label: courses.os, on: filtered },
        off(courses.network),
      ],
    },
    { name: filter.due, options: [{ label: filter.dated, on: filtered }, off(filter.undated)] },
    { name: filter.status, options: [off(filter.todo), off(filter.done)] },
    { name: undated.group, options: [{ label: undated.count, on: props.undated }] },
  ];
});
</script>

<template>
  <div class="filter">
    <template v-for="group in groups" :key="group.name">
      <span class="name">{{ group.name }}</span>
      <div class="options">
        <span v-for="option in group.options" :key="option.label" class="option" :class="{ on: option.on }">
          <span class="box">
            <svg v-if="option.on" viewBox="0 0 24 24"><path d="M5 12l5 5 9-10" /></svg>
          </span>
          {{ option.label }}
        </span>
      </div>
    </template>
  </div>
</template>

<style scoped>
.filter {
  display: grid;
  grid-template-columns: 48px minmax(0, 1fr);
  padding: 2px 16px 10px;
  border-bottom: 1px solid #d8d2ca;
  font-size: 13px;
  line-height: 34px;
}

.name {
  color: #625a52;
  font-size: 12px;
}

.options {
  display: flex;
  flex-wrap: wrap;
  column-gap: 14px;
}

.option {
  display: flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;
}

.on {
  font-weight: 700;
}

.box {
  display: flex;
  box-sizing: border-box;
  width: 14px;
  height: 14px;
  border: 1px solid #857c73;
}

.on .box {
  border-color: #7b2f31;
  background: #7b2f31;
}

svg {
  fill: none;
  stroke: #fff;
  stroke-width: 3.4;
}
</style>
