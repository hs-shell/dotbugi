import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { EMPTY_FILTER } from '@/lib/taskFilters';
import ListView from '@/popover/dashboard/new/ListView';
import type { TaskRowActions } from '@/popover/dashboard/new/TaskRow';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'ko' } }),
}));
vi.mock('@/popover/dashboard/new/Announcements', () => ({ default: () => null }));

let host: HTMLElement;
let root: Root;

beforeEach(() => {
  host = document.createElement('div');
  root = createRoot(host);
});
afterEach(() => act(async () => root.unmount()));

async function render(inSidePanel: boolean) {
  await act(async () =>
    root.render(
      <ListView
        tasks={[]}
        now={new Date()}
        filter={EMPTY_FILTER}
        query=""
        kind="all"
        onKindChange={() => {}}
        isLoading={false}
        isError={false}
        row={{} as TaskRowActions}
        courseIds={[]}
        undated={{ tasks: [], show: false, toggle: () => {} }}
        inSidePanel={inSidePanel}
      />
    )
  );
  const picture = host.querySelector('img')!;
  return { box: picture.parentElement!, picture };
}

describe('all-done screen', () => {
  it('is centered in the side panel, with the character on a line above the text', async () => {
    const { box, picture } = await render(true);

    expect(box.className).toContain('justify-center');
    expect(box.firstElementChild).toBe(picture);
    expect(picture.className).toContain('border-b');
    expect(box.textContent).toBe('list.allDonelist.allDoneDesc');
  });

  it('keeps the character at the bottom of the popover', async () => {
    const { box, picture } = await render(false);

    expect(box.className).toContain('justify-end');
    expect(box.lastElementChild).toBe(picture);
    expect(picture.className).not.toContain('border-b');
  });
});
