import { describe, expect, it } from 'vitest';

import { parseChangelog } from '../../docs/.vitepress/theme/changelog';
import { switchLangPath } from '../../docs/.vitepress/theme/paths';

describe('parseChangelog', () => {
  it('reads version headings and items in file order', () => {
    const source = '# 업데이트 로그\r\n\r\n## v5.4.1\r\n\r\n- 첫째\r\n\r\n## v5.4.0\r\n\r\n- 둘째\r\n- 셋째\r\n';

    expect(parseChangelog(source)).toEqual([
      { version: 'v5.4.1', items: ['첫째'] },
      { version: 'v5.4.0', items: ['둘째', '셋째'] },
    ]);
  });
});

describe('switchLangPath', () => {
  it('points to the same page in another language', () => {
    expect(switchLangPath('guide/basic.md', 'en-US')).toBe('/en/guide/basic');
    expect(switchLangPath('ja/guide/faq.md', 'ko-KR')).toBe('/guide/faq');
    expect(switchLangPath('zh/index.md', 'ja-JP')).toBe('/ja/');
  });
});
