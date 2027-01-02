export interface Release {
  version: string;
  items: string[];
}

/** changelog.md 의 `## vX.Y.Z` 제목과 그 아래 `- ` 목록을 읽는다 (파일에 적힌 순서 = 최신순) */
export function parseChangelog(source: string): Release[] {
  const releases: Release[] = [];
  for (const line of source.split(/\r?\n/)) {
    const version = line.match(/^## (v\d+\.\d+\.\d+)\s*$/)?.[1];
    if (version) releases.push({ version, items: [] });
    else if (line.startsWith('- ')) releases.at(-1)?.items.push(line.slice(2).trim());
  }
  return releases;
}
