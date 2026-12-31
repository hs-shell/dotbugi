import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import SideHandle from '@/popover/handle/SideHandle';

import { assign } from './dashboardFixtures';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, o?: { count?: number }) => (o?.count === undefined ? key : `${key}:${o.count}`),
    i18n: { language: 'en' },
  }),
}));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root;
let container: HTMLDivElement;
const sendMessage = vi.fn<(message: { action: string }) => Promise<object>>(async () => ({
  supported: true,
  open: false,
}));

async function render(store: Record<string, unknown>) {
  vi.stubGlobal('chrome', {
    runtime: { id: 'own', sendMessage, onMessage: { addListener: () => {}, removeListener: () => {} } },
    storage: {
      local: {
        get: (keys: string[], cb: (r: object) => void) =>
          cb(Object.fromEntries(keys.filter((k) => k in store).map((k) => [k, store[k]]))),
      },
      onChanged: { addListener: () => {}, removeListener: () => {} },
    },
  });
  await act(async () => root.render(<SideHandle />));
  await act(async () => {});
}

const button = () => container.querySelector('button');

beforeEach(() => {
  container = document.createElement('div');
  root = createRoot(container);
  sendMessage.mockClear();
});
afterEach(async () => {
  await act(async () => root.unmount());
  vi.unstubAllGlobals();
});

const SIDE = {
  dashboardPlace: 'side',
  trackedCourseIds: ['1'],
  lastRequestTime: '1000',
  assign: [assign('open task', null)],
};

describe('SideHandle', () => {
  it('renders nothing for the page place', async () => {
    await render({});
    expect(button()).toBeNull();
  });

  it('shows a closed button with the count and asks to open with one message', async () => {
    await render(SIDE);
    expect(button()!.getAttribute('aria-expanded')).toBe('false');
    expect(button()!.getAttribute('aria-label')).toBe('trigger.openWithCount:1');
    expect(button()!.textContent).toBe('handle.opentrigger.count:1');
    sendMessage.mockClear();
    await act(async () => button()!.click());
    expect(sendMessage.mock.calls).toEqual([[{ action: 'openSidePanel' }]]);
  });

  it('asks to close, not to open, while the panel is open', async () => {
    sendMessage
      .mockResolvedValueOnce({ supported: true, open: true })
      .mockResolvedValueOnce({ supported: true, open: true });
    await render(SIDE);
    expect(button()!.getAttribute('aria-expanded')).toBe('true');
    sendMessage.mockClear();
    await act(async () => button()!.click());
    expect(sendMessage.mock.calls).toEqual([[{ action: 'closeSidePanel' }]]);
  });

  it('is removed while the page is fullscreen', async () => {
    await render(SIDE);
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, value: document.body });
    await act(async () => void document.dispatchEvent(new Event('fullscreenchange')));
    expect(button()).toBeNull();
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, value: null });
  });
});
