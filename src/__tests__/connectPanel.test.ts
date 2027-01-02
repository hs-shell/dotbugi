import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { connectPanel } from '@/sidepanel/connectPanel';

type OnMessage = (message: unknown, sender: unknown) => void;
let send: OnMessage;
const close = vi.fn();

beforeEach(async () => {
  close.mockClear();
  vi.stubGlobal('close', close);
  vi.stubGlobal('chrome', {
    sidePanel: { open: () => {} },
    runtime: {
      id: 'own',
      onMessage: { addListener: (listener: OnMessage) => (send = listener) },
      connect: () => ({ onDisconnect: { addListener: () => {} } }),
    },
    windows: { getCurrent: async () => ({ id: 7 }) },
  });
  connectPanel();
  await Promise.resolve();
});
afterEach(() => vi.unstubAllGlobals());

const from = (windowId: number, id = 'own') => ({ id, tab: { windowId } });

it('closes only for a close message from its own window', () => {
  send({ action: 'openSidePanel' }, from(7));
  send({ action: 'closeSidePanel' }, from(8));
  send({ action: 'closeSidePanel' }, from(7, 'other'));
  expect(close).not.toHaveBeenCalled();
  send({ action: 'closeSidePanel' }, from(7));
  expect(close).toHaveBeenCalledTimes(1);
});
