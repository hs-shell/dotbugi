<script setup lang="ts">
import './drawings.css';

import { computed } from 'vue';

import { useSiteLang } from '../useSiteLang';
import { screenMessages } from './screenMessages';

defineProps<{ label: string }>();
const { siteLang } = useSiteLang();
const msg = computed(() => screenMessages[siteLang.value]);

const VIDEOS = [
  { key: 'heap', course: 'structures', length: '38:00' },
  { key: 'tcp', course: 'network', length: '55:00' },
  { key: 'udp', course: 'network', length: '35:00' },
] as const;
</script>

<template>
  <div class="drawing frame" role="img" :aria-label="label">
    <div class="player">
      <div class="stage">
        <div class="video">{{ msg.player.video }}</div>
        <div class="progress"><span /></div>
        <div class="controls">
          <b class="title">{{ msg.player.videos.heap }}</b>
          <div class="info">
            {{ msg.courses.structures }} · 4:00 / 38:00 · <b>{{ msg.player.end }}</b>
          </div>
          <div class="buttons">
            <b class="stop">{{ msg.player.stop }}</b>
            <span class="sound">
              <svg class="drawing-icon" viewBox="0 0 24 24">
                <path d="M11 5 6 9H3v6h3l5 4zM15.5 9a4 4 0 0 1 0 6M18.5 6a8 8 0 0 1 0 12" />
              </svg>
              <span class="volume"><span /></span>
            </span>
            <svg class="drawing-icon full" viewBox="0 0 24 24">
              <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />
            </svg>
          </div>
        </div>
      </div>
      <div class="side">
        <div class="head">
          <b>{{ msg.player.list }}</b>
          <span class="muted">1 / 3</span>
          <svg class="drawing-icon" viewBox="0 0 24 24"><path d="M4 4h16v16H4zM15 4v16" /></svg>
        </div>
        <div v-for="(video, index) in VIDEOS" :key="video.key" class="row" :class="{ current: index === 0 }">
          <div>
            <div class="name">{{ msg.player.videos[video.key] }}</div>
            <div class="course">{{ msg.courses[video.course] }}</div>
          </div>
          <span class="muted">{{ video.length }}</span>
          <svg class="drawing-icon grip" viewBox="0 0 24 24"><path d="M4 9h16M4 15h16" /></svg>
        </div>
        <div class="total">
          <b>{{ msg.player.totalLeft }}</b>
          <span>{{ msg.player.totalEnd }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 치수와 색은 확장의 새 플레이어(src/popover/player/new)를 따른다 */
.frame {
  container-type: inline-size;
  border: 1px solid #26211c;
  background: #fff;
  text-align: left;
  font-variant-numeric: tabular-nums;
}

.player {
  display: grid;
  grid-template-columns: minmax(0, 1fr) clamp(230px, 36%, 300px);
}

.video {
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 16 / 9;
  background: #1f1b17;
  color: #fff;
  font-size: 15px;
}

.progress {
  height: 4px;
  background: #d8d2ca;
}

.progress span {
  display: block;
  width: 10.5%;
  height: 100%;
  background: #7b2f31;
}

.controls {
  padding: 12px 16px 10px;
}

.title {
  font-size: 18px;
  line-height: 1.3;
}

.info {
  color: #625a52;
  font-size: 13px;
}

.info b {
  color: #26211c;
}

.buttons {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 8px;
  white-space: nowrap;
}

.stop {
  padding: 0 20px;
  border-radius: 3px;
  background: #26211c;
  color: #fff;
  font-size: 15px;
  line-height: 40px;
}

.sound {
  display: flex;
  align-items: center;
  gap: 12px;
}

.volume {
  position: relative;
  width: 96px;
  height: 6px;
  border-radius: 3px;
  background: linear-gradient(to right, #7b2f31 60%, #d8d2ca 60%);
}

.volume span {
  position: absolute;
  top: -5px;
  left: calc(60% - 8px);
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #7b2f31;
}

.full {
  margin: 0 8px 0 auto;
}

.side {
  display: flex;
  flex-direction: column;
  border-left: 1px solid #d8d2ca;
}

.head {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 52px;
  padding: 0 18px 0 16px;
  font-size: 16px;
}

.head svg {
  margin-left: auto;
}

.muted {
  color: #625a52;
  font-size: 13px;
}

.row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto 16px;
  align-items: center;
  gap: 10px;
  padding: 7px 12px 7px 16px;
  border-top: 1px solid #d8d2ca;
}

.current {
  background: #efe9e0;
}

.current .name {
  font-weight: 700;
}

.name {
  font-weight: 500;
  line-height: 1.35;
}

.course {
  color: #625a52;
  font-size: 12px;
}

.grip {
  color: #857c73;
}

.total {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0 8px;
  margin-top: auto;
  padding: 14px 16px;
  border-top: 1px solid #d8d2ca;
  color: #625a52;
}

.total b {
  color: #26211c;
}

/* 좁은 화면에서는 목록을 영상 아래에 둔다 */
@container (max-width: 559px) {
  .player {
    grid-template-columns: minmax(0, 1fr);
  }

  .side {
    border-top: 1px solid #d8d2ca;
    border-left: 0;
  }
}
</style>
