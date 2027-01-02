import { beforeEach, describe, expect, it, vi } from 'vitest';

import { registerSidePanel } from '@/lib/sidePanel/registerSidePanel';

type OnMessage = (m: unknown, sender: unknown, send: (r: unknown) => void) => boolean | undefined;

function stubChrome(store: Record<string, unknown>, { supported = true } = {}) {
  const messages: OnMessage[] = [];
  const connects: ((port: unknown) => void)[] = [];
  const changes: ((c: Record<string, unknown>, area: string) => void)[] = [];
  const chromeStub = {
    runtime: {
      id: 'own',
      onMessage: { addListener: (l: OnMessage) => messages.push(l) },
      onConnect: { addListener: (l: (port: unknown) => void) => connects.push(l) },
      onStartup: { addListener: vi.fn() },
    },
    sidePanel: supported
      ? {
          open: vi.fn(async () => {}),
          setOptions: vi.fn(async () => {}),
          setPanelBehavior: vi.fn(async () => {}),
        }
      : undefined,
    tabs: { query: vi.fn(async () => [{ id: 1 }, { id: 2 }]), sendMessage: vi.fn(async () => {}) },
    storage: {
      local: { get: (_keys: string[], cb: (r: object) => void) => cb(store) },
      onChanged: {
        addListener: (l: (c: Record<string, unknown>, area: string) => void) => changes.push(l),
      },
    },
  };
  vi.stubGlobal('chrome', chromeStub);
  return { chromeStub, messages, connects, changes };
}

const tab = { id: 'own', tab: { windowId: 7 } };

describe('registerSidePanel', () => {
  beforeEach(() => vi.unstubAllGlobals());

  it('registers nothing when the browser has no side panel API', () => {
    const { messages, connects } = stubChrome({}, { supported: false });
    registerSidePanel();
    expect(messages).toHaveLength(0);
    expect(connects).toHaveLength(0);
  });

  it('opens the panel of the sender window synchronously', () => {
    const { chromeStub, messages } = stubChrome({});
    registerSidePanel();
    messages[0]({ action: 'openSidePanel' }, tab, () => {});
    expect(chromeStub.sidePanel!.open).toHaveBeenCalledWith({ windowId: 7 });
  });

  it('does not open the panel again when it is asked to close', () => {
    const { chromeStub, messages } = stubChrome({});
    registerSidePanel();
    messages[0]({ action: 'closeSidePanel' }, tab, () => {});
    expect(chromeStub.sidePanel!.open).not.toHaveBeenCalled();
  });

  it('ignores messages from other extensions', () => {
    const { chromeStub, messages } = stubChrome({});
    registerSidePanel();
    messages[0]({ action: 'openSidePanel' }, { id: 'other', tab: { windowId: 7 } }, () => {});
    expect(chromeStub.sidePanel!.open).not.toHaveBeenCalled();
  });

  it('answers and tells the tabs of the window whether its panel is open', async () => {
    const { chromeStub, messages, connects } = stubChrome({});
    registerSidePanel();
    const state = () => {
      const send = vi.fn();
      messages[0]({ action: 'getSidePanelState' }, tab, send);
      return send.mock.calls[0][0];
    };
    expect(state()).toEqual({ supported: true, open: false });

    let disconnect = () => {};
    connects[0]({
      name: 'dotbugi-sidepanel:7',
      sender: { id: 'own' },
      onDisconnect: { addListener: (l: () => void) => (disconnect = l) },
    });
    expect(state()).toEqual({ supported: true, open: true });
    await vi.waitFor(() => expect(chromeStub.tabs.sendMessage).toHaveBeenCalledTimes(2));
    expect(chromeStub.tabs.query).toHaveBeenCalledWith({ windowId: 7 });
    expect(chromeStub.tabs.sendMessage).toHaveBeenCalledWith(1, { action: 'sidePanelState', open: true });

    disconnect();
    expect(state()).toEqual({ supported: true, open: false });
    await vi.waitFor(() =>
      expect(chromeStub.tabs.sendMessage).toHaveBeenLastCalledWith(2, { action: 'sidePanelState', open: false })
    );
  });

  it.each([
    [{ dashboardPlace: 'side' }, true],
    [{ dashboardPlace: 'side', design: 'classic' }, false],
    [{ dashboardPlace: 'page' }, false],
    [{}, false],
  ])('sets the toolbar behaviour for the stored settings %o', (store, side) => {
    const { chromeStub } = stubChrome(store);
    registerSidePanel();
    expect(chromeStub.sidePanel!.setPanelBehavior).toHaveBeenLastCalledWith({ openPanelOnActionClick: side });
    expect(chromeStub.sidePanel!.setOptions).toHaveBeenLastCalledWith({ enabled: side });
  });

  it('follows setting changes', () => {
    const store: Record<string, unknown> = {};
    const { chromeStub, changes } = stubChrome(store);
    registerSidePanel();
    store.dashboardPlace = 'side';
    changes[0]({ dashboardPlace: { newValue: 'side' } }, 'local');
    expect(chromeStub.sidePanel!.setPanelBehavior).toHaveBeenLastCalledWith({ openPanelOnActionClick: true });
  });
});
