<script setup lang="ts">
import './drawings.css';

import { computed } from 'vue';

import { useSiteLang } from '../useSiteLang';
import { DASHBOARD_SCENES, type DashboardView } from './dashboardScenes';
import FilterDrawing from './FilterDrawing.vue';
import { screenMessages } from './screenMessages';

const props = defineProps<{ view: DashboardView; label: string }>();
const { siteLang } = useSiteLang();
const msg = computed(() => screenMessages[siteLang.value]);
const scene = computed(() => DASHBOARD_SCENES[props.view]);
/** 우클릭 메뉴를 연 할 일 */
const menuTask = computed(() => ({ hide: 'erd', download: 'week7' })[props.view as string]);
const showsFilter = computed(() => props.view === 'filter' || props.view === 'undatedFilter');

const TABS = ['all', 'vod', 'assign', 'quiz'] as const;
const formatDate = (date: number) =>
  new Intl.DateTimeFormat(siteLang.value, { month: 'long', day: 'numeric', weekday: 'long' }).format(
    new Date(2026, 9, date)
  );
</script>

<template>
  <div class="drawing screen" role="img" :aria-label="label">
    <div class="head">
      <b>{{ msg.list }}</b>
      <b class="off">{{ msg.week }}</b>
      <span class="icons">
        <span>
          <svg class="drawing-icon" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="7" />
            <path d="M16 16l5 5" />
          </svg>
        </span>
        <span :class="{ active: view === 'filter' }">
          <svg class="drawing-icon" viewBox="0 0 24 24"><path d="M3 6h18M7 12h10M10 18h4" /></svg>
        </span>
        <span>
          <svg class="drawing-icon" viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.5-5.8M20 4v5h-5" /></svg>
        </span>
        <span>
          <svg class="drawing-icon more" viewBox="0 0 24 24"><path d="M5 12h.01M12 12h.01M19 12h.01" /></svg>
        </span>
      </span>
    </div>
    <FilterDrawing v-if="showsFilter" :msg="msg" :undated="view === 'undatedFilter'" />
    <div class="tabs">
      <span v-for="tab in TABS" :key="tab" :class="{ current: tab === 'all' }">
        {{ msg.tabs[tab] }} {{ scene.counts[tab] }}
      </span>
    </div>
    <div class="list">
      <div v-for="group in scene.groups" :key="group.day" class="group">
        <div class="day">
          <b>{{ msg.days[group.day] }}</b>
          <span v-if="group.date">{{ formatDate(group.date) }}</span>
        </div>
        <div v-for="task in group.tasks" :key="task.key" class="task" :class="{ picked: task.key === menuTask }">
          <span>{{ task.time ?? msg.noTime }}</span>
          <div class="title">{{ msg.tasks[task.key] }}</div>
          <span class="left">{{ task.left ? msg.left[task.left] : '' }}</span>
          <div class="meta">
            <span v-if="task.isNew" class="tag new">NEW</span>
            <span class="tag" :class="{ urgent: task.left }">{{ msg.kinds[task.kind] }}</span>
            <span>{{ msg.courses[task.course] }}</span>
          </div>
          <div v-if="task.key === menuTask" class="menu">
            <div v-if="view === 'download'">{{ msg.downloadAll }}</div>
            <div>{{ msg.hideTask }}</div>
          </div>
        </div>
      </div>
      <div v-if="view === 'undated'" class="undated">
        <span>{{ msg.undated.count }}</span>
        <b>{{ msg.undated.show }}</b>
      </div>
    </div>
    <div class="done">
      <b class="done-tag">{{ msg.done.title }}</b>
      <b>{{ msg.done[scene.done] }}</b>
      <span class="expand">
        {{ msg.done.expand }}
        <svg class="drawing-icon" viewBox="0 0 24 24"><path d="M6 15l6-6 6 6" /></svg>
      </span>
    </div>
  </div>
</template>

<style scoped>
/* 치수와 색은 확장의 새 대시보드(src/popover/dashboard/new)를 따른다 */
.screen {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: 350px;
  max-width: 100%;
  min-height: 568px;
  overflow: hidden;
  border: 1px solid #26211c;
  border-radius: 14px;
  background: #fff;
  text-align: left;
  font-variant-numeric: tabular-nums;
}

.head {
  display: flex;
  align-items: center;
  gap: 14px;
  height: 52px;
  padding: 4px 10px 0 16px;
  font-size: 19px;
}

.off {
  color: #756c63;
}

.icons {
  display: flex;
  gap: 8px;
  margin-left: auto;
}

.icons span {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
}

.icons .active {
  background: #7b2f31;
  color: #fff;
}

.more {
  stroke-width: 3.5;
}

.tabs {
  display: flex;
  gap: 16px;
  padding: 0 16px;
  border-bottom: 1px solid #d8d2ca;
  white-space: nowrap;
}

.tabs span {
  display: flex;
  align-items: center;
  height: 44px;
  border-bottom: 2px solid transparent;
  color: #575d69;
}

.tabs .current {
  border-color: #26211c;
  color: #26211c;
  font-weight: 700;
}

.list {
  flex: 1;
  padding-bottom: 14px;
}

.group {
  padding-top: 14px;
}

.day {
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding: 0 16px 4px;
  font-size: 13px;
}

.day span {
  color: #625a52;
  font-size: 12px;
}

.task {
  position: relative;
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr) auto;
  align-content: start;
  gap: 0 10px;
  min-height: 56px;
  box-sizing: border-box;
  padding: 8px 16px;
}

.picked {
  background: #efe9e0;
}

.title {
  font-size: 15px;
  font-weight: 600;
  line-height: 1.35;
}

.meta {
  display: flex;
  grid-column: 2 / -1;
  align-items: center;
  gap: 5px;
  margin-top: 3px;
  color: #625a52;
  font-size: 12px;
  line-height: 1.4;
}

.tag {
  flex: none;
  padding: 2px 3px;
  border: 1px solid #26211c;
  color: #26211c;
  font-size: 10px;
  font-weight: 500;
  line-height: 1;
}

.new {
  background: #26211c;
  color: #fff;
  font-weight: 700;
}

.urgent {
  border-color: #7b2f31;
  background: #7b2f31;
  color: #fff;
}

.left {
  padding-top: 3px;
  color: #7b2f31;
  font-size: 12px;
  font-weight: 600;
}

.menu {
  position: absolute;
  top: 34px;
  left: 150px;
  z-index: 1;
  box-sizing: border-box;
  min-width: 148px;
  border: 1px solid #26211c;
  background: #fff;
  box-shadow: 0 4px 14px rgba(38, 33, 28, 0.18);
  font-size: 13px;
  white-space: nowrap;
}

.menu div {
  padding: 11px 12px;
}

.menu div + div {
  border-top: 1px solid #d8d2ca;
}

.undated {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 44px;
  margin-top: 8px;
  padding: 0 16px;
  color: #625a52;
  font-size: 13px;
}

.undated b {
  color: #26211c;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.done {
  display: flex;
  align-items: center;
  gap: 7px;
  height: 48px;
  padding: 0 16px;
  border-top: 1px solid #d8d2ca;
}

.done-tag {
  padding: 4px;
  background: #dcebe0;
  color: #1f5c36;
  font-size: 12px;
  line-height: 1;
}

.expand {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-left: auto;
  color: #625a52;
  font-size: 13px;
}
</style>
