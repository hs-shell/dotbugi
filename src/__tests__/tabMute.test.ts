import { beforeEach, describe, expect, it, vi } from 'vitest';

import { registerTabMute } from '@/lib/tabMute';

type Listener = (message: unknown, sender: unknown, respond: (value: unknown) => void) => unknown;

const SELF = 'self';
let listener: Listener;
let mutedInfo: { muted: boolean; extensionId?: string };
const update = vi.fn(async (_id: number, { muted }: { muted: boolean }) => {
  mutedInfo = { muted, extensionId: SELF };
});

beforeEach(() => {
  mutedInfo = { muted: false };
  update.mockClear();
  vi.stubGlobal('chrome', {
    runtime: { id: SELF, onMessage: { addListener: (l: Listener) => (listener = l) } },
    tabs: { get: async () => ({ mutedInfo }), update },
  });
  registerTabMute();
});

const send = (message: object, sender: object = { id: SELF, tab: { id: 7 } }) =>
  new Promise((resolve) => {
    if (listener(message, sender, resolve) !== true) resolve('ignored');
  });
const mute = (muted: boolean, force = false) => send({ action: 'setTabMuted', muted, force });

describe('tab mute', () => {
  it('mutes and releases the tab of the sender', async () => {
    expect(await mute(true)).toBe(true);
    expect(update).toHaveBeenCalledWith(7, { muted: true });
    expect(await send({ action: 'getTabMuted' })).toBe(true);
    await mute(false);
    expect(mutedInfo.muted).toBe(false);
  });

  it('releases a tab the user muted only when asked to', async () => {
    mutedInfo = { muted: true };
    expect(await mute(false)).toBe(false);
    expect(mutedInfo.muted).toBe(true);
    expect(await mute(false, true)).toBe(true);
    expect(mutedInfo.muted).toBe(false);
  });

  it('keeps the order of quick requests', async () => {
    await Promise.all([mute(true), mute(false), mute(true)]);
    expect(mutedInfo.muted).toBe(true);
  });

  it('reports a failure', async () => {
    update.mockRejectedValueOnce(new Error('no tab'));
    expect(await mute(true)).toBe(false);
  });

  it('ignores other extensions and pages without a tab', async () => {
    const message = { action: 'setTabMuted', muted: true };
    expect(await send(message, { id: 'other', tab: { id: 7 } })).toBe('ignored');
    expect(await send(message, { id: SELF })).toBe('ignored');
  });
});
