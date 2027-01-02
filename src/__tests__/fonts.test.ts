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

// scripts/build-fonts.py writes the characters of the built fonts. When this fails, build the fonts again
describe('font characters', () => {
  const characters: Record<string, string> = JSON.parse(readFileSync('scripts/font-characters.json', 'utf8'));

  it.each(['ja', 'zh'])('covers every UI text in %s', (language) => {
    const covered = new Set(characters[language]);
    const folder = `src/i18n/locales/${language}`;
    let text = readdirSync(folder)
      .map((file) => readFileSync(`${folder}/${file}`, 'utf8'))
      .join('');
    const dates = new Intl.DateTimeFormat(language, { dateStyle: 'full' });
    const relative = new Intl.RelativeTimeFormat(language, { numeric: 'auto' });
    for (let day = 1; day <= 7; day++) text += dates.format(new Date(2026, 9, day)) + relative.format(1 - day, 'day');
    const needed = text.match(/[\u3040-\u30ff\u4e00-\u9fff]/g) ?? [];
    expect([...new Set(needed)].filter((character) => !covered.has(character))).toEqual([]);
  });
});
