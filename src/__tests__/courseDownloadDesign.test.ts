import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { createDownloadButton } from '@/lib/courseStatus/downloadButton';
import { startPageDesign } from '@/lib/pageDesign';
import { runVodDownload, type VodDownloadResult } from '@/lib/vodDownload/controller';

const controller = vi.hoisted(() => ({
  active: null as { vodUrl: string; percent: number } | null,
  saved: new Set<string>(),
  listeners: new Set<() => void>(),
}));
vi.mock('@/lib/vodDownload/controller', () => ({
  runVodDownload: vi.fn(),
  cancelVodDownload: vi.fn(),
  getActiveVodDownload: () => controller.active,
  getSavedCmids: () => controller.saved,
  subscribeVodDownload: (listener: () => void) => controller.listeners.add(listener),
}));

type Listener = (changes: Record<string, { newValue: unknown }>) => void;
const listeners: Listener[] = [];
const switchDesign = (design: string) => listeners.forEach((l) => l({ design: { newValue: design } }));
const update = () => controller.listeners.forEach((l) => l());

const URL = 'https://learn.hansung.ac.kr/mod/vod/view.php?id=7';

beforeAll(async () => {
  vi.stubGlobal('chrome', {
    runtime: {},
    storage: {
      local: { get: (_keys: string[], cb: (r: object) => void) => cb({}) },
      onChanged: { addListener: (l: Listener) => listeners.push(l) },
    },
  });
  await startPageDesign();
});

beforeEach(() => {
  vi.mocked(runVodDownload).mockReset();
  controller.active = null;
  controller.saved = new Set();
  controller.listeners.clear();
  switchDesign('new');
});

function button() {
  const root = createDownloadButton(URL, '7', 'a.mp4').shadowRoot!;
  const find = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  return {
    css: () => find('style').textContent!,
    start: find<HTMLButtonElement>('.start'),
    cancel: find<HTMLButtonElement>('.cancel'),
    saved: find('.saved'),
    msg: find('.msg'),
  };
}

async function finishWith(result: VodDownloadResult) {
  vi.mocked(runVodDownload).mockResolvedValue(result);
  const view = button();
  view.start.click();
  await vi.waitFor(() => expect(view.msg.textContent).not.toBe(''));
  return view;
}

describe('course page download button in the new design', () => {
  it('uses one fixed tag size and switches styles with the design', () => {
    const { css } = button();
    expect(css()).toContain('width:42px;height:21px');

    switchDesign('classic');
    expect(css()).not.toContain('width:42px');
    expect(css()).toContain('border-radius:6px');

    switchDesign('new');
    expect(css()).toContain('width:42px;height:21px');
  });

  it('fills the tag by the progress while downloading', () => {
    const { cancel, start } = button();
    controller.active = { vodUrl: URL, percent: 42 };
    update();

    expect(start.hidden).toBe(true);
    expect(cancel.hidden).toBe(false);
    expect(cancel.textContent).toBe('42%');
    expect(cancel.style.getPropertyValue('--percent')).toBe('42%');
  });

  it('shows the saved state as a non button', () => {
    const { saved, start } = button();
    controller.saved = new Set(['7']);
    update();

    expect(saved.hidden).toBe(false);
    expect(saved.tagName).toBe('SPAN');
    expect(start.hidden).toBe(true);
  });

  it.each(['done', 'cancelled'] as const)('keeps %s for screen readers only', async (result) => {
    const { msg } = await finishWith(result);
    expect(msg.textContent).toBe(`vodDownload.tag.${result}`);
    expect(msg.classList.contains('quiet')).toBe(true);
    expect(msg.getAttribute('role')).toBe('status');
  });

  it.each(['busy', 'failed', 'encrypted', 'unsupported'] as const)('shows %s visibly', async (result) => {
    const { msg } = await finishWith(result);
    expect(msg.textContent).toBe(`vodDownload.tag.${result}`);
    expect(msg.classList.contains('quiet')).toBe(false);
  });

  it('keeps the classic wording in the classic design', async () => {
    switchDesign('classic');
    const { msg, css } = await finishWith('failed');
    expect(msg.textContent).toBe('vodDownload.failed');
    expect(css()).not.toContain('.quiet');
  });
});
