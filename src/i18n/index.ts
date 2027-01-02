import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import koCommon from './locales/ko/common.json';
import koPopover from './locales/ko/popover.json';
import koPlayer from './locales/ko/player.json';
import koConnect from './locales/ko/connect.json';
import koDashboard from './locales/ko/dashboard.json';

import enCommon from './locales/en/common.json';
import enPopover from './locales/en/popover.json';
import enPlayer from './locales/en/player.json';
import enConnect from './locales/en/connect.json';
import enDashboard from './locales/en/dashboard.json';

import jaCommon from './locales/ja/common.json';
import jaPopover from './locales/ja/popover.json';
import jaPlayer from './locales/ja/player.json';
import jaConnect from './locales/ja/connect.json';
import jaDashboard from './locales/ja/dashboard.json';

import zhCommon from './locales/zh/common.json';
import zhPopover from './locales/zh/popover.json';
import zhPlayer from './locales/zh/player.json';
import zhConnect from './locales/zh/connect.json';
import zhDashboard from './locales/zh/dashboard.json';

export const SUPPORTED_LANGUAGES = [
  { code: 'ko', label: '한국어' },
  { code: 'en', label: 'English' },
  { code: 'ja', label: '日本語' },
  { code: 'zh', label: '中文' },
] as const;

export type LanguageCode = (typeof SUPPORTED_LANGUAGES)[number]['code'];

function detectLanguage(): LanguageCode {
  const navLang = navigator.language.split('-')[0];
  const supported = SUPPORTED_LANGUAGES.map((l) => l.code) as readonly string[];
  return supported.includes(navLang) ? (navLang as LanguageCode) : 'ko';
}

const resources = {
  ko: { common: koCommon, popover: koPopover, player: koPlayer, connect: koConnect, dashboard: koDashboard },
  en: { common: enCommon, popover: enPopover, player: enPlayer, connect: enConnect, dashboard: enDashboard },
  ja: { common: jaCommon, popover: jaPopover, player: jaPlayer, connect: jaConnect, dashboard: jaDashboard },
  zh: { common: zhCommon, popover: zhPopover, player: zhPlayer, connect: zhConnect, dashboard: zhDashboard },
};

i18n.use(initReactI18next).init({
  resources,
  lng: detectLanguage(),
  fallbackLng: 'ko',
  defaultNS: 'common',
  ns: ['common', 'popover', 'player', 'connect', 'dashboard'],
  interpolation: { escapeValue: false },
});

// chrome.storage에서 저장된 언어 설정을 불러와서 적용
if (typeof chrome !== 'undefined' && chrome.storage?.local) {
  chrome.storage.local.get<{ language?: string }>('language', (result) => {
    if (result.language && i18n.language !== result.language) {
      i18n.changeLanguage(result.language);
    }
  });
}

export function changeLanguage(lng: LanguageCode) {
  i18n.changeLanguage(lng);
  if (typeof chrome !== 'undefined' && chrome.storage?.local) {
    chrome.storage.local.set({ language: lng });
  }
}

export default i18n;
