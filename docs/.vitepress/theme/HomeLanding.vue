<script setup lang="ts">
import { computed } from 'vue';
import { withBase } from 'vitepress';
import { STORE_URL } from '../storeUrl';
import { MASCOT_IMAGE } from './links';
import { homeMessages, type CaseKey } from './homeMessages';
import { splitBold } from './splitBold';
import { useSiteLang } from './useSiteLang';

const CASE_PATHS: Record<CaseKey, string> = {
  dashboard: '/guide/basic',
  playback: '/guide/advanced',
  status: '/guide/advanced',
  calendar: '/guide/calendar',
};
const { siteLang, pageLink } = useSiteLang();
const msg = computed(() => homeMessages[siteLang.value]);

// VitePress 는 제목 id 를 NFKD 로 풀어 쓰므로 같은 형태로 맞춰야 한글, 일본어 제목으로 이동한다
const caseLink = (key: CaseKey, path: string) => {
  const { heading } = msg.value.cases[key];
  return pageLink(path) + (heading ? `#${heading.normalize('NFKD')}` : '');
};
</script>

<template>
  <div class="home-landing">
    <section class="hero site-plaid section">
      <div class="inner hero-grid">
        <div class="sign">
          <h1>{{ msg.hero.title }}</h1>
          <p class="lead">{{ msg.hero.lead }}</p>
          <a class="install" :href="STORE_URL">{{ msg.hero.install }}</a>
          <p class="note">
            <template v-for="(part, index) in splitBold(msg.hero.installNote)" :key="index">
              <b v-if="part.bold">{{ part.text }}</b>
              <template v-else>{{ part.text }}</template>
            </template>
          </p>
        </div>
        <img class="mascot" :src="withBase(MASCOT_IMAGE)" :alt="msg.hero.mascotAlt" width="720" height="720" />
      </div>
    </section>

    <section class="cases section">
      <div class="inner">
        <h2>{{ msg.casesTitle }}</h2>
        <div v-for="(path, key) in CASE_PATHS" :key="key" class="case">
          <p class="quote">{{ msg.cases[key].quote }}</p>
          <div>
            <h3>{{ msg.cases[key].title }}</h3>
            <p>
              {{ msg.cases[key].body }}
              <a class="case-link" :href="caseLink(key, path)">{{ msg.cases[key].linkText }}</a>
            </p>
            <p v-if="msg.cases[key].note" class="case-note">{{ msg.cases[key].note }}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="report section">
      <div class="inner report-grid">
        <div>
          <h2>{{ msg.report.title }}</h2>
          <p>{{ msg.report.body }}</p>
          <p>{{ msg.report.languages }}</p>
        </div>
        <img
          class="dashboard"
          :src="withBase('/images/guide-dashboard.png')"
          :alt="msg.report.imageAlt"
          width="700"
          height="1100"
        />
      </div>
    </section>
  </div>
</template>

<style scoped>
.home-landing {
  --ink: #26211c;
  --paper: #fff;
  --wine: #7b2f31;
  --tweed: #8a7558;
  --footer-rule: #6b6259;
  --title-size: clamp(42px, 5.4vw, 70px);
}

/* 영어 제목은 글자 폭이 넓어 안내판에서 네 줄로 쪼개진다 */
.home-landing:lang(en) {
  --title-size: clamp(36px, 4.4vw, 56px);
}

/* 일본어 제목의 긴 문절이 좁은 화면에서 한 줄에 들어가게 한다 */
.home-landing:lang(ja) {
  --title-size: clamp(36px, 5.4vw, 70px);
}

h1,
h2,
h3 {
  font-family: var(--site-heading-font);
  font-weight: var(--site-heading-weight);
  text-wrap: balance;
}

h1 {
  font-size: var(--title-size);
  line-height: 1.12;
  letter-spacing: -0.01em;
}

/* 중국어 제목이 단어 중간에서 끊기지 않도록 문장부호에서만 줄바꿈 */
.home-landing:lang(zh) :is(h1, h2, h3) {
  word-break: keep-all;
}

h2 {
  font-size: clamp(32px, 3.8vw, 48px);
  line-height: 1.2;
}

h3 {
  margin-bottom: 6px;
  color: var(--wine);
  font-size: 27px;
  line-height: 1.3;
}

p {
  text-wrap: pretty;
}

.section {
  padding: 0 clamp(20px, 5vw, 64px);
}

.inner {
  max-width: 1152px;
  margin: 0 auto;
}

.hero-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(420px, 100%), 1fr));
  gap: 0 32px;
  align-items: end;
}

.sign {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  align-self: center;
  gap: 18px;
  margin: 48px 0;
  padding: 36px clamp(22px, 3vw, 40px) 40px;
  background: var(--paper);
  color: var(--ink);
}

.lead {
  font-size: 19px;
}

.install {
  display: inline-flex;
  align-items: center;
  min-height: 52px;
  padding: 0 24px;
  border-radius: 2px;
  background: var(--wine);
  color: var(--paper);
  font-weight: 700;
}

.note {
  font-size: 15px;
}

.mascot {
  width: min(560px, 100%);
  margin: 0 auto;
}

.cases {
  background: var(--paper);
  color: var(--ink);
}

.cases .inner {
  padding: 80px 0 88px;
}

.cases h2 {
  margin-bottom: 32px;
}

.case {
  position: relative;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr));
  gap: 8px 56px;
  padding: 30px 0;
  border-top: 1px solid var(--ink);
}

.quote {
  font-size: 20px;
  line-height: 1.5;
}

.case:hover h3 {
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 6px;
}

.case-link {
  text-decoration: underline;
  text-underline-offset: 4px;
}

/* 줄 전체를 눌러도 링크로 이동 */
.case-link::after {
  position: absolute;
  inset: 0;
  content: '';
}

.case-note {
  margin-top: 6px;
  font-size: 15px;
  opacity: 0.72;
}

.report {
  background: var(--ink);
  color: var(--paper);
}

.report-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr));
  gap: 40px 56px;
  align-items: center;
  padding: 80px 0;
}

.report h2 {
  margin-bottom: 16px;
}

.report p + p {
  margin-top: 14px;
}

.dashboard {
  width: 350px;
  margin: 0 auto;
  border-radius: 16px;
}
</style>
