import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// setup.ts 가 '@/i18n' 을 모킹하므로 실제 모듈을 불러온다
vi.unmock('@/i18n');

async function loadI18n(navLang: string, saved?: string) {
  vi.spyOn(window.navigator, 'language', 'get').mockReturnValue(navLang);
  vi.stubGlobal('chrome', {
    storage: { local: { get: (_key: string, cb: (r: { language?: string }) => void) => cb({ language: saved }) } },
  });
  return (await import('@/i18n')).default;
}

describe('initial language', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it.each([
    ['fr-FR', 'en'],
    ['ko-KR', 'ko'],
    ['ja', 'ja'],
    ['zh-TW', 'zh'],
  ])('uses the browser language %s as %s', async (navLang, expected) => {
    const i18n = await loadI18n(navLang);
    expect(i18n.language).toBe(expected);
  });

  it('prefers the language saved in chrome.storage', async () => {
    const i18n = await loadI18n('fr-FR', 'ja');
    expect(i18n.language).toBe('ja');
  });
});
