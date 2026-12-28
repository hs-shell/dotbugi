import { execFileSync } from 'node:child_process';
import type { MarkdownOptions } from 'vitepress';

type MarkdownIt = Parameters<NonNullable<MarkdownOptions['config']>>[0];

const VERSION_HEADING = /^v\d+\.\d+\.\d+$/;

// 태그가 없으면 빈 문자열을 돌려줘 날짜를 비워 둔다(임의로 만들지 않는다)
function tagDate(tag: string): string {
  try {
    return execFileSync('git', ['log', '-1', '--format=%as', tag, '--'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return '';
  }
}

function formatDate(day: string, lang: string): string {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString(lang, { dateStyle: 'medium', timeZone: 'UTC' });
}

// 업데이트 로그의 버전 제목마다 구역을 만들고 제목 아래에 태그 날짜를 붙인다
export function releaseDates(md: MarkdownIt): void {
  md.core.ruler.push('release-dates', (state) => {
    const path: string = state.env.relativePath ?? '';
    if (!path.endsWith('updates/changelog.md')) return;

    const lang = /^(en|ja|zh)\//.exec(path)?.[1] ?? 'ko';
    const html = (content: string) => Object.assign(new state.Token('html_block', '', 0), { content });
    const tokens: typeof state.tokens = [];
    let isOpen = false;
    let date = '';

    state.tokens.forEach((token, index) => {
      const version = state.tokens[index + 1]?.content ?? '';
      if (token.type === 'heading_open' && token.tag === 'h2' && VERSION_HEADING.test(version)) {
        tokens.push(html(`${isOpen ? '</section>' : ''}<section class="v5-release"><div>`));
        isOpen = true;
        const day = tagDate(version);
        date = day ? `<p class="v5-date"><time datetime="${day}">${formatDate(day, lang)}</time></p>` : '';
        tokens.push(token);
        return;
      }
      tokens.push(token);
      if (isOpen && token.type === 'heading_close' && token.tag === 'h2') tokens.push(html(`${date}</div>`));
    });

    if (isOpen) tokens.push(html('</section>'));
    state.tokens = tokens;
  });
}
