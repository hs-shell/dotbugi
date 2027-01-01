import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const i18n = vi.hoisted(() => ({ language: 'ko', listeners: [] as ((language: string) => void)[] }));
vi.mock('@/i18n', () => ({
  default: {
    get language() {
      return i18n.language;
    },
    on: (_event: string, listener: (language: string) => void) => i18n.listeners.push(listener),
  },
}));

import { FONT_VARIABLE, startFonts } from '@/lib/fonts';

const currentFont = () => document.documentElement.style.getPropertyValue(FONT_VARIABLE);

describe('startFonts', () => {
  beforeEach(() => {
    document.head.innerHTML = '';
    document.documentElement.removeAttribute('style');
    i18n.listeners.length = 0;
    vi.stubGlobal('chrome', { runtime: { getURL: (path: string) => `chrome-extension://id/${path}` } });
  });

  it.each([
    ['ja', 'Dotboogi JP'],
    ['zh', 'Dotboogi SC'],
  ])('uses the bundled font in %s', (language, family) => {
    i18n.language = language;
    startFonts();
    expect(currentFont()).toContain(family);
  });

  it('follows the language and keeps the system font in Korean and English', () => {
    i18n.language = 'ko';
    startFonts();
    expect(currentFont()).toBe('');
    i18n.listeners.forEach((listener) => listener('ja'));
    expect(currentFont()).toContain('Dotboogi JP');
    i18n.listeners.forEach((listener) => listener('en'));
    expect(currentFont()).toBe('');
  });

  it('points to files that exist', () => {
    startFonts();
    const files = [...document.head.innerHTML.matchAll(/chrome-extension:\/\/id\/([\w./-]+)/g)].map(
      (match) => match[1]
    );
    expect(files).toHaveLength(4);
    files.forEach((file) => expect(existsSync(`public/${file}`)).toBe(true));
  });
});

// Same ranges as scripts/build-fonts.py. EXTRA lists the UI characters outside them that were in the last build
describe('font characters', () => {
  const EXTRA = { ja: '', zh: '浏' };
  const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

  it.each([
    ['ja', 'euc-jp', [...range(1, 8), ...range(16, 47)]],
    ['zh', 'gb2312', [...range(1, 9), ...range(16, 55)]],
  ] as const)('covers every UI text in %s', (language, encoding, rows) => {
    const bytes = rows.flatMap((row) => range(1, 94).flatMap((cell) => [row + 0xa0, cell + 0xa0]));
    const covered = new Set(new TextDecoder(encoding).decode(new Uint8Array(bytes)) + EXTRA[language]);
    const folder = `src/i18n/locales/${language}`;
    const text = readdirSync(folder)
      .map((file) => readFileSync(`${folder}/${file}`, 'utf8'))
      .join('');
    const ideographs = text.match(/[\u3040-\u30ff\u4e00-\u9fff]/g) ?? [];
    expect([...new Set(ideographs)].filter((character) => !covered.has(character))).toEqual([]);
  });
});
