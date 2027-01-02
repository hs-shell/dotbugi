import type { FooterKey, GuidePage, SiteLang } from './paths';

export interface SiteMessages {
  brand: string;
  mainNav: string;
  guide: string;
  updates: string;
  version: string;
  newDesign: string;
  oldDesign: string;
  language: string;
  close: string;
  tabsNav: string;
  tabs: Record<GuidePage, string>;
  footer: Record<FooterKey, string>;
  legalNav: string;
  effective: string;
  updateTitle: string;
  latest: string;
  notFound: string;
  goHome: string;
}

export const siteMessages: Record<SiteLang, SiteMessages> = {
  'ko-KR': {
    brand: '돋부기',
    mainNav: '주 메뉴',
    guide: '사용법',
    updates: '업데이트',
    version: '사용법 버전',
    newDesign: '새 디자인',
    oldDesign: '이전 디자인',
    language: '언어',
    close: '닫기',
    tabsNav: '사용법 목차',
    tabs: {
      basic: '시작하기',
      advanced: '자세한 사용법',
      calendar: 'Google 캘린더 연동',
      faq: '자주 묻는 질문',
      notice: '공지사항',
    },
    footer: {
      notice: '공지사항',
      faq: '자주 묻는 질문',
      overview: '서비스 개요',
      privacy: '개인정보 처리방침',
      terms: '이용약관',
    },
    legalNav: '서비스 정보',
    effective: '시행일',
    updateTitle: '{version}에서 바뀐 점',
    latest: '최신',
    notFound: '페이지를 찾을 수 없습니다.',
    goHome: '홈으로',
  },
  'en-US': {
    brand: 'Dotboogi',
    mainNav: 'Main menu',
    guide: 'Guide',
    updates: 'Updates',
    version: 'Guide version',
    newDesign: 'New design',
    oldDesign: 'Previous design',
    language: 'Language',
    close: 'Close',
    tabsNav: 'Guide contents',
    tabs: {
      basic: 'Getting started',
      advanced: 'Advanced guide',
      calendar: 'Google Calendar',
      faq: 'FAQ',
      notice: 'Notice',
    },
    footer: {
      notice: 'Notice',
      faq: 'FAQ',
      overview: 'Service Overview',
      privacy: 'Privacy Policy',
      terms: 'Terms of Service',
    },
    legalNav: 'Service information',
    effective: 'Effective',
    updateTitle: 'What changed in {version}',
    latest: 'Latest',
    notFound: 'Page not found.',
    goHome: 'Go home',
  },
  'ja-JP': {
    brand: 'Dotboogi',
    mainNav: 'メインメニュー',
    guide: '使い方',
    updates: '更新履歴',
    version: '使い方のバージョン',
    newDesign: '新しいデザイン',
    oldDesign: '以前のデザイン',
    language: '言語',
    close: '閉じる',
    tabsNav: '使い方の目次',
    tabs: {
      basic: 'はじめる',
      advanced: '詳しい使い方',
      calendar: 'Google カレンダー連携',
      faq: 'よくある質問',
      notice: 'お知らせ',
    },
    footer: {
      notice: 'お知らせ',
      faq: 'よくある質問',
      overview: 'サービス概要',
      privacy: 'プライバシーポリシー',
      terms: '利用規約',
    },
    legalNav: 'サービス情報',
    effective: '施行日',
    updateTitle: '{version} の変更点',
    latest: '最新',
    notFound: 'ページが見つかりません。',
    goHome: 'ホームへ',
  },
  'zh-CN': {
    brand: 'Dotboogi',
    mainNav: '主菜单',
    guide: '使用方法',
    updates: '更新日志',
    version: '使用方法版本',
    newDesign: '新设计',
    oldDesign: '旧设计',
    language: '语言',
    close: '关闭',
    tabsNav: '使用方法目录',
    tabs: {
      basic: '快速入门',
      advanced: '详细用法',
      calendar: 'Google 日历同步',
      faq: '常见问题',
      notice: '公告',
    },
    footer: {
      notice: '公告',
      faq: '常见问题',
      overview: '服务概览',
      privacy: '隐私政策',
      terms: '服务条款',
    },
    legalNav: '服务信息',
    effective: '生效日期',
    updateTitle: '{version} 有哪些变化',
    latest: '最新',
    notFound: '找不到页面。',
    goHome: '返回首页',
  },
};
