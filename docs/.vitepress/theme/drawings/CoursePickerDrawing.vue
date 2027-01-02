<script setup lang="ts">
import './drawings.css';

import { useDrawingMessages } from './useDrawingMessages';

const msg = useDrawingMessages();
// 마지막(비교과) 과목만 꺼진 상태로 그린다
const CHECKED = [true, true, false];
</script>

<template>
  <div class="drawing courses" role="img" :aria-label="msg.courses.label">
    <div v-for="(name, index) in msg.courses.names" :key="name" class="course">
      <span class="avatar" />
      <b>{{ name }}</b>
      <span class="state" :class="{ 'drawing-muted': !CHECKED[index] }">
        {{ CHECKED[index] ? msg.courses.shown : msg.courses.hidden }}
        <span class="box" :class="{ checked: CHECKED[index] }">
          <svg v-if="CHECKED[index]" class="drawing-icon" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        </span>
      </span>
    </div>
  </div>
</template>

<style scoped>
.courses {
  width: 480px;
  max-width: 100%;
  border: 1px solid #26211c;
  background: #fff;
  font-size: 17px;
}

.course {
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 62px;
  padding: 0 18px;
}

.course + .course {
  border-top: 1px solid #d8d2ca;
}

.avatar {
  flex: none;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #ded8cf;
}

b {
  flex: 1;
}

.state {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.box {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border: 1px solid #857c73;
  color: #fff;
}

.box.checked {
  border-color: #7b2f31;
  background: #7b2f31;
}
</style>
