<script setup lang="ts">
defineProps<{ kind: 'done' | 'open' | 'urgent' | 'closed' | 'hidden' }>();
</script>

<template>
  <span class="status-tag" :class="kind"><slot /></span>
</template>

<style scoped>
/* 확장 화면의 표시를 그대로 그린 것이라 다크 모드에서도 색을 바꾸지 않는다 */
.status-tag {
  display: inline-block;
  padding: 4px 7px;
  border: 1px solid transparent;
  font-size: 13px;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
}

.done {
  background: #dcebe0;
  color: #1f5c36;
}

.open {
  border-color: #26211c;
  background: #fff;
  color: #26211c;
}

.urgent {
  background: #7b2f31;
  color: #fff;
}

.closed {
  background: #e6e0d8;
  color: #4a423a;
}

.hidden {
  border: 1px dashed #857c73;
  background: #fff;
  color: #625a52;
}
</style>
