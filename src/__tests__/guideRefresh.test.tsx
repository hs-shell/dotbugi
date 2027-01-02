import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { publishPageRefresh, type PageRefresh } from '@/lib/pageRefresh';
import GuideRefresh from '@/popover/player/new/GuideRefresh';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

let root: Root;
let host: HTMLElement;
const run = vi.fn();
const publish = (state: Partial<PageRefresh>) =>
  act(async () =>
    publishPageRefresh({ isPending: false, isError: false, refreshTime: 1, hasCourses: true, run, ...state })
  );
const text = () => host.querySelector('p')!.textContent;
const button = () => host.querySelector('button')!;
const press = () => act(async () => button().click());

beforeEach(async () => {
  run.mockReset();
  host = document.createElement('div');
  root = createRoot(host);
  await act(async () => root.render(<GuideRefresh />));
});
afterEach(() =>
  act(async () => {
    root.unmount();
    publishPageRefresh(null);
  })
);

describe('refresh in the missing video guide', () => {
  it('runs the refresh of the dashboard and tells how it went', async () => {
    await publish({});
    expect(text()).toBe('empty.refresh');
    await press();
    expect(run).toHaveBeenCalledOnce();
    await publish({ isPending: true });
    expect(text()).toBe('empty.refreshing');
    expect(button().disabled).toBe(true);
    await publish({ refreshTime: 2 });
    expect(text()).toBe('empty.refreshed');
  });

  it('lets a failed refresh be tried again', async () => {
    await publish({});
    await press();
    await publish({ isError: true });
    expect(text()).toBe('empty.refreshFailed');
    expect(button().disabled).toBe(false);
  });

  it('says nothing about a refresh that was started elsewhere', async () => {
    await publish({ refreshTime: 2, isError: true });
    expect(text()).toBe('empty.refresh');
  });

  it('points to the first step when no course is shown', async () => {
    await publish({ hasCourses: false });
    expect(text()).toBe('empty.noCourse');
    expect(button().disabled).toBe(true);
  });
});
