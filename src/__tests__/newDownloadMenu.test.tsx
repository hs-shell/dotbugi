import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { VodDownloadState } from '@/hooks/useVodDownload';
import i18n from '@/i18n';
import { toTasks } from '@/lib/dashboardTasks';
import DownloadToast from '@/popover/dashboard/new/DownloadToast';
import TaskRow from '@/popover/dashboard/new/TaskRow';

import { assign, NOW, vod } from './dashboardFixtures';
import './renderHook';

vi.unmock('@/i18n');

const first = vod('lecture1');
const second = vod('lecture2');

let root: Root;
let container: HTMLDivElement;
const onToggle = vi.fn();

const state = (over: Partial<VodDownloadState> = {}): VodDownloadState => ({
  activeUrl: null,
  percent: 0,
  batch: undefined,
  isSaved: () => false,
  start: vi.fn(),
  startAll: vi.fn(),
  cancel: vi.fn(),
  ...over,
});

beforeEach(async () => {
  vi.clearAllMocks();
  await i18n.changeLanguage('ko');
  container = document.body.appendChild(document.createElement('div'));
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});

interface Shown {
  vods?: ReturnType<typeof vod>[];
  assigns?: ReturnType<typeof assign>[];
  download?: VodDownloadState;
  open?: boolean;
}

async function show({ vods = [], assigns = [], download = state(), open = false }: Shown) {
  const [task] = toTasks(vods, assigns, []);
  await act(async () =>
    root.render(
      <TaskRow
        task={task}
        now={NOW}
        download={download}
        onHide={() => {}}
        openId={open ? task.id : null}
        onToggle={onToggle}
        isNew={() => false}
      />
    )
  );
  return download;
}

const rightClick = (element: Element) =>
  act(async () => void element.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })));
const menu = () => document.querySelector('[role="menu"]')!;
/** 메뉴의 항목과 구분선을 위에서부터 */
const entries = () =>
  [...menu().querySelectorAll('[role="menuitem"], [role="separator"]')].map((el) =>
    el.getAttribute('role') === 'separator' ? '---' : el.textContent
  );
const choose = (label: string) =>
  act(async () =>
    [...menu().querySelectorAll<HTMLElement>('[role="menuitem"]')].find((el) => el.textContent === label)!.click()
  );
const taskRow = () => container.querySelector('button[aria-expanded]')!;
const videoRow = (title: string) =>
  [...container.querySelectorAll('a')].find((a) => a.textContent!.startsWith(title))!.parentElement!;

describe('row context menu', () => {
  it('offers download above hide for a video', async () => {
    const download = await show({ vods: [first, second], open: true });
    expect(videoRow('lecture1').querySelectorAll('button')).toHaveLength(0);

    await rightClick(videoRow('lecture1'));
    expect(entries()).toEqual(['다운로드', '---', '이 태스크 숨기기']);
    await choose('다운로드');
    expect(download.start).toHaveBeenCalledWith(first);
  });

  it('offers download all for a week with several videos', async () => {
    const download = await show({ vods: [first, second] });

    await rightClick(taskRow());
    expect(entries()).toEqual(['전체 다운로드', '---', '이 태스크 숨기기']);
    await choose('전체 다운로드');
    expect(download.startAll).toHaveBeenCalledWith([first, second]);
  });

  it('downloads the only video of a week directly', async () => {
    const download = await show({ vods: [first] });

    await rightClick(taskRow());
    expect(entries()).toEqual(['다운로드', '---', '이 태스크 숨기기']);
    await choose('다운로드');
    expect(download.start).toHaveBeenCalledWith(first);
    expect(download.startAll).not.toHaveBeenCalled();
  });

  it('keeps only hide for an assignment', async () => {
    await show({ assigns: [assign('report', '2026-10-15 23:59:00')] });

    await rightClick(container.querySelector('a')!);
    expect(entries()).toEqual(['이 태스크 숨기기']);
  });

  it('turns download into cancel while the row is downloading', async () => {
    const download = await show({ vods: [first, second], download: state({ activeUrl: second.url }) });

    await rightClick(taskRow());
    expect(entries()).toEqual(['다운로드 취소', '---', '이 태스크 숨기기']);
    await choose('다운로드 취소');
    expect(download.cancel).toHaveBeenCalledOnce();
  });
});

describe('download toast', () => {
  const showToast = async (over: Partial<VodDownloadState>) => {
    const download = state({ activeUrl: first.url, ...over });
    await act(async () => root.render(<DownloadToast {...download} />));
    return download;
  };
  const toast = () => container.firstElementChild as HTMLElement;

  it('shows the percentage of a single download and cancels it', async () => {
    const download = await showToast({ percent: 42 });
    expect(toast().textContent).toBe('다운로드 중 42%취소');
    expect(toast().style.background).toContain('42%');

    await act(async () => toast().querySelector('button')!.click());
    expect(download.cancel).toHaveBeenCalledOnce();
  });

  it('shows the position in a batch and fills by the overall progress', async () => {
    await showToast({ percent: 50, batch: { index: 2, total: 4 } });
    expect(toast().textContent).toBe('다운로드 중 2/4취소');
    expect(toast().style.background).toContain('37.5%');
  });

  it('leaves the rows as they are while downloading', async () => {
    await show({ vods: [first, second], open: true });
    const before = container.textContent;
    await show({ vods: [first, second], open: true, download: state({ activeUrl: first.url, percent: 42 }) });
    expect(container.textContent).toBe(before);
  });
});
