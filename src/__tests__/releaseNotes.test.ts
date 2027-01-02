import { describe, expect, it } from 'vitest';

import { addRelease, latestRelease, parseNote } from '../../.github/scripts/release-notes.ts';

const NOTE = '- ko: 한국어\r\n- en: English\r\n- ja: 日本語\r\n- zh: 中文';

describe('latestRelease', () => {
  it('reads the newest version and its PR numbers, without closed issues', () => {
    const url = 'https://github.com/hs-shell/dotbugi';
    const changelog = `# Changelog

## [6.0.0](${url}/compare/v5.4.2...v6.0.0) (2027-01-05)

### Features

* new list ([#262](${url}/issues/262)) ([abc1234](${url}/commit/abc1234)), closes [#255](${url}/issues/255)
* side panel ([#278](${url}/issues/278)) ([abc1235](${url}/commit/abc1235))

## [5.4.2](${url}/compare/v5.4.1...v5.4.2) (2026-12-28)

* old ([#246](${url}/issues/246)) ([abc1236](${url}/commit/abc1236))
`;
    expect(latestRelease(changelog)).toEqual({ version: 'v6.0.0', prs: [262, 278] });
  });
});

describe('parseNote', () => {
  it('reads one line per language and stops at the next section', () => {
    const body = `Closes #1\r\n\r\n## Release note\r\n\r\n${NOTE}\r\n\r\n## Testing\r\n\r\n- ko: other`;
    expect(parseNote(body)).toEqual({ ko: '한국어', en: 'English', ja: '日本語', zh: '中文' });
  });

  it.each([
    ['no section', 'Closes #1'],
    ['an empty template', '## Release note\n\n- ko:\n- en:\n- ja:\n- zh:\n'],
    ['a commented section', `<!--\n## Release note\n${NOTE}\n-->`],
  ])('returns null for %s', (_name, body) => {
    expect(parseNote(body)).toBeNull();
  });

  it('rejects a missing language and markup', () => {
    expect(() => parseNote('## Release note\n- ko: 한국어\n- en: English\n- ja:\n- zh: 中文')).toThrow('ja');
    expect(() => parseNote(`## Release note\n${NOTE.replace('English', '<img src=x>')}`)).toThrow('HTML');
    expect(() => parseNote(`## Release note\n${NOTE.replace('English', '{{ a }}')}`)).toThrow('HTML');
  });
});

describe('addRelease', () => {
  const source = '# Update Log\n\n## v5.4.2\n\n- Old\n';

  it('adds the release on top', () => {
    expect(addRelease(source, 'v6.0.0', ['A', 'B'])).toBe(
      '# Update Log\n\n## v6.0.0\n\n- A\n- B\n\n## v5.4.2\n\n- Old\n'
    );
  });

  it('keeps an entry written by hand and skips a release without notes', () => {
    expect(addRelease(source, 'v5.4.2', ['New'])).toBe(source);
    expect(addRelease(source, 'v6.0.0', [])).toBe(source);
  });
});
