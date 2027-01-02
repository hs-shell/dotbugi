// Release PR 브랜치에서 실행한다: 이번 버전에 들어간 PR 들의 Release note 를 업데이트 로그 4개에 모은다
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

import { addRelease, latestRelease, type Lang, type Note, NOTE_FILES, parseNote } from './release-notes.ts';

const { version, prs } = latestRelease(readFileSync('CHANGELOG.md', 'utf8'));
const notes: Note[] = [];
for (const pr of prs) {
  const body = execFileSync('gh', ['pr', 'view', String(pr), '--json', 'body', '-q', '.body'], { encoding: 'utf8' });
  try {
    const note = parseNote(body);
    console.log(`#${pr}: ${note?.ko ?? '(Release note 없음, 제외)'}`);
    if (note) notes.push(note);
  } catch (error) {
    throw new Error(`#${pr}: ${(error as Error).message}`, { cause: error });
  }
}

for (const [lang, file] of Object.entries(NOTE_FILES) as [Lang, string][]) {
  const source = readFileSync(file, 'utf8');
  const items = notes.map((note) => note[lang]);
  writeFileSync(file, addRelease(source, version, items));
}
