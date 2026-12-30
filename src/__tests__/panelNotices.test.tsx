import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { DashboardData } from '@/hooks/useDashboard';
import NewDashboard from '@/popover/dashboard/new/NewDashboard';
import type { ViewState } from '@/popover/dashboard/new/useViewState';
import { EMPTY_FILTER } from '@/lib/taskFilters';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'ko' } }),
}));
vi.mock('@/hooks/useNewMarks', () => ({ useNewMarks: () => () => false }));
vi.mock('@/popover/dashboard/new/Header', () => ({ default: () => null }));
vi.mock('@/popover/dashboard/new/ListView', () => ({ default: () => <main /> }));
vi.mock('@/popover/dashboard/new/SettingsView', () => ({ default: () => <main /> }));

let host: HTMLElement;
let root: Root;

beforeEach(() => {
  host = document.createElement('div');
  root = createRoot(host);
});
afterEach(() => act(async () => root.unmount()));

const DONE = { id: 'n1', type: 'success', messageKey: 'refreshSuccess', autoDismiss: true };
const FAILED = { ...DONE, type: 'error', messageKey: 'autoRefresh.banner.error', retry: () => {} };

async function render({ notice = DONE, screen = 'list', inSidePanel = true, activeUrl = null as string | null }) {
  const data = {
    vods: [],
    assigns: [],
    quizzes: [],
    undated: { vods: [], show: false, toggle: () => {} },
    seen: { trackedIds: [] },
    download: { activeUrl, percent: 10, batch: null, cancel: () => {} },
    calendar: {},
    notifications: [notice],
    dismissNotification: () => {},
  } as unknown as DashboardData;
  const view = { screen, filter: EMPTY_FILTER, query: '' } as unknown as ViewState;
  await act(async () => root.render(<NewDashboard data={data} view={view} inSidePanel={inSidePanel} />));
  return host.querySelector('[role="status"]');
}

describe('notices in the side panel', () => {
  it('sit right above the bottom row, over the download progress', async () => {
    const notice = await render({ activeUrl: 'https://example.com/1' });
    const stack = notice!.closest('.absolute')!;
    expect(stack.className).toContain('bottom-[58px]');
    expect(notice!.className).toContain('h-[44px]');
    expect(stack.lastElementChild!.textContent).toContain('download.running');
    expect(stack.firstElementChild!.contains(notice)).toBe(true);
  });

  it('also show in the settings, which have no bottom row', async () => {
    const notice = await render({ screen: 'settings' });
    expect(notice!.closest('.absolute')!.className).toContain('bottom-[12px]');
  });

  it('leave room below the list only when they stay', async () => {
    await render({});
    expect(host.firstElementChild!.className).not.toContain('pb-[56px]');
    await render({ notice: FAILED });
    expect(host.firstElementChild!.className).toContain('pb-[56px]');
  });

  it('stay out of the popover, which shows them above the button', async () => {
    expect(await render({ inSidePanel: false })).toBeNull();
  });
});
