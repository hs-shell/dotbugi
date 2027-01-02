import { defineConfig } from 'vitepress';

import { releaseDates } from './releaseDates';

const BASE = '/dotboogi/v5/';
const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;700&family=IBM+Plex+Sans+JP:wght@400;700&family=Noto+Sans+SC:wght@400;700&display=swap';

interface LocaleText {
  nav: [guide: string, updates: string];
  sidebar: [basic: string, advanced: string, calendar: string, faq: string, notice: string];
  footer: [notice: string, faq: string, overview: string, privacy: string, terms: string];
  versions: [next: string, current: string];
  labels: { mainMenu: string; version: string; language: string; guide: string };
}

function localeTheme(prefix: string, text: LocaleText) {
  const page = (path: string, label: string) => ({ text: label, link: `${prefix}${path}` });
  const [guide, updates] = text.nav;
  const [basic, advanced, calendar, faq, notice] = text.sidebar;
  const [footerNotice, footerFaq, overview, privacy, terms] = text.footer;
  const [next, current] = text.versions;

  return {
    nav: [
      { ...page('/guide/basic', guide), section: 'guide' },
      { ...page('/updates/changelog', updates), section: 'updates' },
    ],
    sidebar: [
      page('/guide/basic', basic),
      page('/guide/advanced', advanced),
      page('/guide/calendar', calendar),
      page('/guide/faq', faq),
      page('/guide/notice', notice),
    ],
    footerLinks: [
      page('/guide/notice', footerNotice),
      page('/guide/faq', footerFaq),
      page('/overview', overview),
      page('/privacy', privacy),
      page('/terms', terms),
    ],
    // v6 와 v5 는 서로 다른 빌드라 base 바깥의 절대 경로를 그대로 쓴다
    versions: [
      { text: next, href: '/dotboogi/' },
      { text: current, href: BASE, current: true },
    ],
    labels: text.labels,
  };
}

export default defineConfig({
  title: '돋부기',
  base: BASE,
  description: 'dotbugi v5 사용 가이드 및 업데이트 내역',
  appearance: false,
  markdown: { config: releaseDates },

  head: [
    ['link', { rel: 'icon', href: `${BASE}favicon.png`, type: 'image/png' }],
    ['link', { rel: 'stylesheet', href: FONTS_URL }],
  ],

  locales: {
    root: {
      label: '한국어',
      lang: 'ko-KR',
      themeConfig: localeTheme('', {
        nav: ['사용법', '업데이트'],
        sidebar: ['시작하기', '자세한 사용법', 'Google 캘린더 연동', '자주 묻는 질문', '공지사항'],
        footer: ['공지사항', '자주 묻는 질문', '서비스 개요', '개인정보 처리방침', '이용약관'],
        versions: ['v6 새 디자인', 'v5 이전 디자인'],
        labels: { mainMenu: '주 메뉴', version: '사용법 버전: v5', language: '언어 선택', guide: '사용법' },
      }),
    },
    en: {
      label: 'English',
      lang: 'en-US',
      themeConfig: localeTheme('/en', {
        nav: ['Guide', 'Updates'],
        sidebar: ['Quick Start', 'Advanced Guide', 'Google Calendar', 'FAQ', 'Notice'],
        footer: ['Notice', 'FAQ', 'Service Overview', 'Privacy Policy', 'Terms of Service'],
        versions: ['v6 New design', 'v5 Previous design'],
        labels: { mainMenu: 'Main menu', version: 'Guide version: v5', language: 'Language', guide: 'Guide' },
      }),
    },
    ja: {
      label: '日本語',
      lang: 'ja-JP',
      themeConfig: localeTheme('/ja', {
        nav: ['ガイド', '更新履歴'],
        sidebar: ['はじめに', '詳細ガイド', 'Google カレンダー連携', 'よくある質問', 'お知らせ'],
        footer: ['お知らせ', 'よくある質問', 'サービス概要', 'プライバシーポリシー', '利用規約'],
        versions: ['v6 新デザイン', 'v5 旧デザイン'],
        labels: { mainMenu: 'メインメニュー', version: 'ガイドのバージョン: v5', language: '言語', guide: 'ガイド' },
      }),
    },
    zh: {
      label: '中文',
      lang: 'zh-CN',
      themeConfig: localeTheme('/zh', {
        nav: ['指南', '更新日志'],
        sidebar: ['快速入门', '高级指南', 'Google 日历', '常见问题', '公告'],
        footer: ['公告', '常见问题', '服务概览', '隐私政策', '服务条款'],
        versions: ['v6 新版设计', 'v5 旧版设计'],
        labels: { mainMenu: '主菜单', version: '指南版本: v5', language: '语言', guide: '指南' },
      }),
    },
  },
});
