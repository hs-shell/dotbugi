<script setup lang="ts">
import { ref, computed } from 'vue';
import { useData } from 'vitepress';

import { siteMessages } from './siteMessages';
import { useSiteLang } from './useSiteLang';

const dismissed = ref(false);
const { lang } = useData();
const { siteLang } = useSiteLang();

const messages: Record<string, { text: string; link: string; linkText: string }> = {
  'ko-KR': {
    text: 'LMS 출석 인정 관련 공지사항:',
    link: '/dotboogi/guide/notice',
    linkText: '돋부기는 배속 프로그램이 아닙니다. 자세히 알아보기 →',
  },
  'en-US': {
    text: 'Notice regarding LMS attendance:',
    link: '/dotboogi/en/guide/notice',
    linkText: 'Dotboogi is NOT a speed-up program. Learn more →',
  },
  'ja-JP': {
    text: 'LMS出席認定に関するお知らせ:',
    link: '/dotboogi/ja/guide/notice',
    linkText: 'Dotboogiは倍速プログラムではありません。詳細はこちら →',
  },
  'zh-CN': {
    text: 'LMS出勤认定相关公告:',
    link: '/dotboogi/zh/guide/notice',
    linkText: 'Dotboogi 不是倍速程序。了解详情 →',
  },
};

const msg = computed(() => messages[lang.value] || messages['ko-KR']);
</script>

<template>
  <div v-if="!dismissed" class="announcement-bar">
    <div class="announcement-content">
      <span class="announcement-text">{{ msg.text }}</span>
      <a :href="msg.link" class="announcement-link">{{ msg.linkText }}</a>
    </div>
    <button class="announcement-close" :aria-label="siteMessages[siteLang].close" @click="dismissed = true">
      &times;
    </button>
  </div>
</template>

<style scoped>
.announcement-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #7b2f31;
  color: #fff;
  padding: 10px 40px;
  font-size: 14px;
  line-height: 1.5;
  position: relative;
  z-index: 30;
}

.announcement-content {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  justify-content: center;
}

.announcement-text {
  font-weight: 600;
}

.announcement-link {
  color: #f3d9d5;
  text-decoration: underline;
  text-underline-offset: 2px;
  transition: color 0.2s;
}

.announcement-link:hover {
  color: #fff;
}

.announcement-close {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #f3d9d5;
  font-size: 20px;
  cursor: pointer;
  padding: 0 4px;
  line-height: 1;
  transition: color 0.2s;
}

.announcement-close:hover {
  color: #fff;
}

/* 좁은 화면에서는 머리말을 빼고 링크만 한 줄로 */
@media (max-width: 599px) {
  .announcement-bar {
    padding: 10px 30px 10px 8px;
    font-size: clamp(11.5px, 3.3vw, 13px);
  }

  .announcement-close {
    right: 8px;
  }

  .announcement-text {
    display: none;
  }
}
</style>
