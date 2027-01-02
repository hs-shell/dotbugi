import { createContentLoader } from 'vitepress';

import { parseChangelog, type Release } from './changelog';
import { stripLocale } from './paths';

declare const data: Record<string, Release[]>;
export { data };

export default createContentLoader(['updates/changelog.md', '*/updates/changelog.md'], {
  includeSrc: true,
  transform(pages): Record<string, Release[]> {
    return Object.fromEntries(
      pages.map(({ url, src }) => {
        // url 은 `/en/updates/changelog.html` 형태라 언어 접두사만 키로 남긴다
        const path = url.replace(/^\//, '');
        const prefix = path.slice(0, path.length - stripLocale(path).length);
        return [prefix ? `/${prefix.slice(0, -1)}` : '', parseChangelog(src ?? '')];
      })
    );
  },
});
