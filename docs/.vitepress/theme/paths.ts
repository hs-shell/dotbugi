export type SiteLang = 'ko-KR' | 'en-US' | 'ja-JP' | 'zh-CN';

export const LANGUAGES: { lang: SiteLang; prefix: string; code: string; name: string }[] = [
  { lang: 'ko-KR', prefix: '', code: 'KO', name: '한국어' },
  { lang: 'en-US', prefix: '/en', code: 'EN', name: 'English' },
  { lang: 'ja-JP', prefix: '/ja', code: 'JA', name: '日本語' },
  { lang: 'zh-CN', prefix: '/zh', code: 'ZH', name: '中文' },
];

export type GuidePage = 'basic' | 'advanced' | 'calendar' | 'faq' | 'notice';
export const GUIDE_PAGES: GuidePage[] = ['basic', 'advanced', 'calendar', 'faq', 'notice'];

export type FooterKey = 'notice' | 'faq' | 'overview' | 'privacy' | 'terms';
export const FOOTER_PATHS: Record<FooterKey, string> = {
  notice: '/guide/notice',
  faq: '/guide/faq',
  overview: '/overview',
  privacy: '/privacy',
  terms: '/terms',
};

export const LEGAL_PAGES = ['overview', 'privacy', 'terms'] as const;

export const UPDATES_PATH = '/updates/changelog';
export const guidePath = (page: GuidePage) => `/guide/${page}`;

export const resolveLang = (lang: string): SiteLang => LANGUAGES.find((item) => item.lang === lang)?.lang ?? 'ko-KR';

const prefixOf = (lang: SiteLang) => LANGUAGES.find((item) => item.lang === lang)!.prefix;

export const localizedPath = (lang: SiteLang, path: string) => `${prefixOf(lang)}${path}`;

/** `en/guide/basic.md` 같은 상대 경로에서 언어 접두사를 뺀 `guide/basic.md` */
export const stripLocale = (relativePath: string) => relativePath.replace(/^(en|ja|zh)\//, '');

/** 언어를 바꿔도 보던 페이지에 머문다 */
export const switchLangPath = (relativePath: string, lang: SiteLang) =>
  localizedPath(lang, `/${stripLocale(relativePath).replace(/(index)?\.md$/, '')}`);
