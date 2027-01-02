import { execFileSync } from 'node:child_process';

import { createContentLoader } from 'vitepress';

import { parseChangelog, type Release } from './changelog';
import { stripLocale } from './paths';
import { RELEASE_DATES } from './releaseDates';

type DatedRelease = Release & { date?: string };

declare const data: Record<string, DatedRelease[]>;
export { data };

/** 새 버전은 Release PR 을 머지한 커밋의 날짜를 쓴다. 아직 머지 전이면 날짜가 없다 */
function releaseDate(version: string): string | undefined {
  if (RELEASE_DATES[version]) return RELEASE_DATES[version];
  const subject = `^chore(main): release ${version.slice(1).replaceAll('.', '\\.')}\\b`;
  return (
    execFileSync('git', ['log', '-1', '--format=%as', `--grep=${subject}`], { encoding: 'utf8' }).trim() || undefined
  );
}

export default createContentLoader(['updates/changelog.md', '*/updates/changelog.md'], {
  includeSrc: true,
  transform(pages): Record<string, DatedRelease[]> {
    return Object.fromEntries(
      pages.map(({ url, src }) => {
        // url 은 `/en/updates/changelog.html` 형태라 언어 접두사만 키로 남긴다
        const path = url.replace(/^\//, '');
        const prefix = path.slice(0, path.length - stripLocale(path).length);
        return [
          prefix ? `/${prefix.slice(0, -1)}` : '',
          parseChangelog(src ?? '').map((release) => ({ ...release, date: releaseDate(release.version) })),
        ];
      })
    );
  },
});
