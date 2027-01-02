import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { loadMainPage, type MainPage } from '@/lib/sidePanel/loadMainPage';
import SidePanelApp from '@/sidepanel/SidePanelApp';

vi.mock('@/lib/sidePanel/loadMainPage', () => ({ loadMainPage: vi.fn() }));
vi.mock('@/sidepanel/PanelDashboard', () => ({ default: () => <p>dashboard</p> }));
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
}));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root;
let container: HTMLDivElement;
let onUpdated: ((id: number, info: object, tab: object) => void) | null;

const load = vi.mocked(loadMainPage);
const ready: MainPage = { status: 'ready', doc: document };
const settle = () => act(async () => {});
const tabLoaded = (url: string) => act(async () => onUpdated?.(1, { status: 'complete' }, { url }));

beforeEach(() => {
  onUpdated = null;
  load.mockReset();
  vi.stubGlobal('chrome', {
    storage: { onChanged: { addListener: () => {}, removeListener: () => {} } },
    tabs: {
      onUpdated: {
        addListener: (l: typeof onUpdated) => (onUpdated = l),
        removeListener: () => (onUpdated = null),
      },
    },
  });
  container = document.createElement('div');
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  vi.unstubAllGlobals();
});

describe('SidePanelApp', () => {
  it('shows the header and the tabs while the LMS page loads, but they cannot be used yet', async () => {
    load.mockReturnValue(new Promise(() => {}));
    await act(async () => root.render(<SidePanelApp />));
    for (const text of ['view.list', 'view.week', 'tabs.all', 'tabs.vod'])
      expect(container.textContent).toContain(text);
    expect(container.querySelector('header')!.closest('[inert]')).not.toBeNull();
    expect(container.querySelector('nav')!.closest('[inert]')).not.toBeNull();
    expect(container.querySelector('[role="status"]')).not.toBeNull();
  });

  it('shows the login screen and loads once the LMS tab has finished loading', async () => {
    load.mockResolvedValueOnce({ status: 'loggedOut' }).mockResolvedValue(ready);
    await act(async () => root.render(<SidePanelApp />));
    await settle();
    expect(container.textContent).toContain('panel.loginTitle');
    expect(container.querySelector('a')!.getAttribute('href')).toBe('https://learn.hansung.ac.kr/');

    await tabLoaded('https://example.com/');
    expect(load).toHaveBeenCalledTimes(1);
    await tabLoaded('https://learn.hansung.ac.kr/');
    expect(container.textContent).toBe('dashboard');
    expect(onUpdated).toBeNull();
  });

  it('loads again when it becomes visible while logged out', async () => {
    load.mockResolvedValueOnce({ status: 'loggedOut' }).mockResolvedValue(ready);
    await act(async () => root.render(<SidePanelApp />));
    await settle();
    await act(async () => void document.dispatchEvent(new Event('visibilitychange')));
    expect(container.textContent).toBe('dashboard');
  });

  it('does not show the login screen on a network error', async () => {
    load.mockResolvedValue({ status: 'error' });
    await act(async () => root.render(<SidePanelApp />));
    await settle();
    expect(container.textContent).toContain('error.occurred');
    expect(container.textContent).not.toContain('panel.loginTitle');
  });
});
