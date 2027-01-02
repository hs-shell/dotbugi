/** 업데이트 로그 파일의 언어. 한국어는 docs 바로 아래에 있다 */
export const NOTE_FILES = {
  ko: 'docs/updates/changelog.md',
  en: 'docs/en/updates/changelog.md',
  ja: 'docs/ja/updates/changelog.md',
  zh: 'docs/zh/updates/changelog.md',
} as const;

export type Lang = keyof typeof NOTE_FILES;
export type Note = Record<Lang, string>;
const LANGS = Object.keys(NOTE_FILES) as Lang[];

/** CHANGELOG.md 맨 위 버전과 거기에 적힌 PR 번호 */
export function latestRelease(changelog: string): { version: string; prs: number[] } {
  const [, section = ''] = changelog.split(/^## (?=\[?\d)/m);
  const version = section.match(/^\[?(\d+\.\d+\.\d+)/)?.[1];
  if (!version) throw new Error('CHANGELOG.md 에서 버전을 찾지 못했습니다');
  // release-please 는 제목 끝의 PR 번호를 `([#1](…/issues/1))` 로 쓴다. 뒤에 붙는 `closes [#2]` 는 이슈라 뺀다
  const prs = [...section.matchAll(/\(\[#(\d+)\]\([^)]*\)\)/g)].map((m) => Number(m[1]));
  return { version: `v${version}`, prs: [...new Set(prs)] };
}

/** PR 본문의 `## Release note` 아래 `- ko: …` 줄. 없으면 null, 언어가 빠졌으면 오류 */
export function parseNote(body: string): Note | null {
  const text = body.replace(/<!--[\s\S]*?(?:-->|$)/g, '');
  const section = text.split(/^## /m).find((part) => /^release note\s*$/im.test(part.split('\n')[0]));
  if (!section) return null;
  const note: Partial<Note> = {};
  for (const lang of LANGS) {
    const line = section.match(new RegExp(`^- ${lang}:[ \\t]*(.*)$`, 'm'))?.[1].trim();
    if (line) note[lang] = line;
  }
  const missing = LANGS.filter((lang) => !note[lang]);
  if (missing.length === LANGS.length) return null;
  if (missing.length > 0) throw new Error(`Release note 에 빠진 언어: ${missing.join(', ')}`);
  // 문서 페이지에 그대로 들어가므로 HTML 과 Vue 문법은 받지 않는다
  if (LANGS.some((lang) => /[<>]|\{\{/.test(note[lang]!))) throw new Error('Release note 에 HTML 을 쓸 수 없습니다');
  return note as Note;
}

/** 맨 위에 새 버전을 넣는다. 손으로 먼저 적은 버전은 그대로 둔다 */
export function addRelease(source: string, version: string, items: string[]): string {
  if (items.length === 0 || source.split(/\r?\n/).includes(`## ${version}`)) return source;
  const entry = `## ${version}\n\n${items.map((item) => `- ${item}\n`).join('')}`;
  const first = source.search(/^## /m);
  return first < 0 ? `${source.trimEnd()}\n\n${entry}` : `${source.slice(0, first)}${entry}\n${source.slice(first)}`;
}
