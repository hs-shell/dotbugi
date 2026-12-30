import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import Dashboard from '@/popover/dashboard/Dashboard';

import { stubChromeStorage } from './renderHook';

const place = vi.hoisted(() => ({ place: 'side', open: false }));
const dismiss = vi.hoisted(() => vi.fn());
vi.mock('@/hooks/useDashboardPlace', () => ({ useDashboardPlace: () => ({ ...place }) }));
vi.mock('@/hooks/useDashboard', () => ({
  useDashboard: () => ({
    vods: [],
    assigns: [],
    quizzes: [],
    undated: { vods: [], hiddenTasks: [], show: false },
    seen: { trackedIds: [] },
    taskCount: 0,
    download: { activeUrl: null },
    notifications: [{ id: 'n1', type: 'success', messageKey: 'refreshSuccess', autoDismiss: true }],
    dismissNotification: dismiss,
  }),
}));

let root: Root;
let host: HTMLElement;
const render = () => act(async () => root.render(<Dashboard />));
const notice = () => host.querySelector('[role="status"]');

describe('notices on the LMS page with the side panel', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    dismiss.mockClear();
    vi.stubGlobal('chrome', stubChromeStorage({ design: 'new' }).chromeStub);
    host = document.body.appendChild(document.createElement('div'));
    root = createRoot(host);
  });
  afterEach(async () => {
    await act(async () => root.unmount());
    host.remove();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('shows them without the Dotbugi button while the panel is closed', async () => {
    place.open = false;
    await render();
    expect(notice()).toBeTruthy();
    expect(notice()!.closest('.hidden')).toBeNull();
    expect(host.querySelector('[aria-haspopup="dialog"]')).toBeNull();
  });

  it('hides them while the panel is open, and still lets them expire', async () => {
    place.open = true;
    await render();
    expect(notice()!.closest('.hidden')).toBeTruthy();
    await act(async () => vi.advanceTimersByTime(4000));
    expect(dismiss).toHaveBeenCalledWith('n1');
  });
});
