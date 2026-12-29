import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import en from '@/i18n/locales/en/dashboard.json';
import ja from '@/i18n/locales/ja/dashboard.json';
import ko from '@/i18n/locales/ko/dashboard.json';
import zh from '@/i18n/locales/zh/dashboard.json';
import DesignChoiceDialog from '@/popover/designChoice/DesignChoiceDialog';

import { stubChromeStorage } from './renderHook';

const i18n = vi.hoisted(() => ({ language: 'ko' }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n }) }));

beforeAll(() => {
  // jsdom 에는 showModal 이 없다
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.open = true;
  };
});

let root: Root | null = null;
afterEach(async () => {
  await act(async () => root?.unmount());
  root = null;
  document.body.replaceChildren();
  i18n.language = 'ko';
});

async function render(store: Record<string, unknown>) {
  const { chromeStub, emitChange } = stubChromeStorage(store);
  Object.assign(chromeStub.storage.local, { remove: (key: string) => delete store[key] });
  vi.stubGlobal('chrome', chromeStub);
  const container = document.body.appendChild(document.createElement('div'));
  root = createRoot(container);
  await act(async () => root!.render(<DesignChoiceDialog />));
  const dialog = () => container.querySelector('dialog');
  const button = (name: string) =>
    [...container.querySelectorAll('button')].find((b) => b.textContent === `settings.${name}`)!;
  return { chromeStub, emitChange, dialog, button };
}

const press = (target: Element, key: string, shiftKey = false) => {
  const event = new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  return event;
};

describe('DesignChoiceDialog', () => {
  it('stays hidden without the flag', async () => {
    const { dialog } = await render({});
    expect(dialog()).toBeNull();
  });

  it('stays hidden when storage cannot be read', async () => {
    const { chromeStub, dialog } = await render({});
    await act(async () => root!.unmount());
    Object.assign(chromeStub, { runtime: { lastError: { message: 'failed' } } });
    chromeStub.storage.local.get = (_keys, cb) => cb({ designChoicePending: true });
    root = createRoot(document.body.firstElementChild!);
    await act(async () => root!.render(<DesignChoiceDialog />));
    expect(dialog()).toBeNull();
  });

  it('opens as a labelled modal with focus on the dialog itself', async () => {
    const { dialog } = await render({ designChoicePending: true });
    expect(dialog()!.open).toBe(true);
    expect(dialog()!.getAttribute('aria-modal')).toBe('true');
    expect(dialog()!.getAttribute('aria-label')).toBe('designChoice.label');
    expect(document.activeElement).toBe(dialog());
  });

  it.each([
    ['classicDesign', 'classic'],
    ['newDesign', 'new'],
  ])('saves the design and clears the flag on %s', async (name, design) => {
    const store: Record<string, unknown> = { designChoicePending: true };
    const { dialog, button } = await render(store);
    await act(async () => button(name).click());
    expect(store).toEqual({ design });
    expect(dialog()).toBeNull();
  });

  it('cannot be dismissed with Escape or the backdrop', async () => {
    const store = { designChoicePending: true };
    const { dialog } = await render(store);
    let escape!: KeyboardEvent;
    await act(async () => {
      escape = press(dialog()!, 'Escape');
      dialog()!.click();
    });
    expect(escape.defaultPrevented).toBe(true);
    expect(dialog()!.open).toBe(true);
    expect(store).toEqual({ designChoicePending: true });
  });

  it('keeps Tab inside the dialog', async () => {
    const { dialog, button } = await render({ designChoicePending: true });
    const link = dialog()!.querySelector('a')!;

    link.focus();
    expect(press(link, 'Tab').defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(button('classicDesign'));

    expect(press(button('classicDesign'), 'Tab', true).defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(link);
  });

  it('closes when the flag is cleared in another tab', async () => {
    const { dialog, emitChange } = await render({ designChoicePending: true });
    await emitChange({ designChoicePending: { oldValue: true } });
    expect(dialog()).toBeNull();
  });

  it.each([
    ['ko', ''],
    ['en', 'en/'],
    ['ja', 'ja/'],
    ['zh', 'zh/'],
  ])('links to the %s changelog in a new tab', async (language, path) => {
    i18n.language = language;
    const { dialog } = await render({ designChoicePending: true });
    const link = dialog()!.querySelector('a')!;
    expect(link.href).toBe(`https://hs-shell.github.io/dotbugi/${path}updates/changelog`);
    expect(link.target).toBe('_blank');
    expect(link.rel).toBe('noopener noreferrer');
  });

  it.each(['ko', 'en', 'ja', 'zh'])('shows both designs in %s', async (language) => {
    i18n.language = language;
    const { dialog } = await render({ designChoicePending: true });
    const sources = [...dialog()!.querySelectorAll('img')].map((img) => img.getAttribute('src'));
    expect(sources[0]).toContain(`design-classic-${language}.webp`);
    expect(sources[1]).toContain(`design-new-${language}.webp`);
  });

  it('has the copy in all four languages', () => {
    for (const locale of [ko, en, ja, zh]) {
      expect(Object.keys(locale.designChoice)).toEqual(Object.keys(ko.designChoice));
      expect(Object.values(locale.designChoice).every(Boolean)).toBe(true);
    }
  });
});
