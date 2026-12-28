import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  cancelVodDownload,
  getActiveVodDownload,
  getSavedCmids,
  runVodDownload,
  runVodDownloads,
} from '@/lib/vodDownload/controller';
import { downloadVod } from '@/lib/vodDownload/download';

vi.mock('@/lib/vodDownload/download', () => ({ downloadVod: vi.fn(), removeFile: vi.fn() }));

const url = (id: number) => `https://learn.hansung.ac.kr/mod/vod/view.php?id=${id}`;
const files = (...names: string[]) => names.map((fileName, i) => ({ vodUrl: url(100 + i), fileName }));

/** 폴더 흉내: 이름마다 파일 또는 폴더가 있다 */
function fakeFolder(existing: Record<string, 'file' | 'directory'> = {}) {
  const entries = new Map(Object.entries(existing));
  const getFileHandle = vi.fn(async (name: string, options?: { create?: boolean }) => {
    const kind = entries.get(name);
    if (kind === 'directory') throw new DOMException('', 'TypeMismatchError');
    if (!kind) {
      if (!options?.create) throw new DOMException('', 'NotFoundError');
      entries.set(name, 'file');
    }
    return { name } as FileSystemFileHandle;
  });
  return { dir: { getFileHandle } as unknown as FileSystemDirectoryHandle, getFileHandle };
}

const savedNames = () => vi.mocked(downloadVod).mock.calls.map(([, handle]) => handle.name);

function pickFolder(folder = fakeFolder()) {
  window.showDirectoryPicker = vi.fn().mockResolvedValue(folder.dir);
  return folder;
}

const untilAborted = (signal: AbortSignal) =>
  new Promise<void>((_resolve, reject) => signal.addEventListener('abort', () => reject(signal.reason)));

beforeEach(() => {
  vi.mocked(downloadVod).mockReset().mockResolvedValue(undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
  delete window.showDirectoryPicker;
  delete window.showSaveFilePicker;
});

describe('runVodDownloads', () => {
  it('asks for a folder once and downloads the files one after another', async () => {
    pickFolder();
    const finishers: (() => void)[] = [];
    vi.mocked(downloadVod).mockImplementation(() => new Promise<void>((resolve) => finishers.push(resolve)));
    const addSpy = vi.spyOn(window, 'addEventListener');
    const onStart = vi.fn();

    const running = runVodDownloads(files('a.mp4', 'b.mp4'), onStart);
    await vi.waitFor(() => expect(finishers).toHaveLength(1));
    expect(getActiveVodDownload()).toEqual({ vodUrl: url(100), percent: 0, batch: { index: 1, total: 2 } });
    finishers[0]();
    await vi.waitFor(() => expect(finishers).toHaveLength(2));
    expect(getActiveVodDownload()).toEqual({ vodUrl: url(101), percent: 0, batch: { index: 2, total: 2 } });
    finishers[1]();

    await expect(running).resolves.toEqual({ done: 2, failed: 0 });
    expect(window.showDirectoryPicker).toHaveBeenCalledOnce();
    expect(window.showDirectoryPicker).toHaveBeenCalledWith({ mode: 'readwrite', startIn: 'downloads' });
    expect(onStart).toHaveBeenCalledOnce();
    expect(addSpy.mock.calls.filter(([type]) => type === 'beforeunload')).toHaveLength(1);
    expect(getSavedCmids().has('100') && getSavedCmids().has('101')).toBe(true);
    expect(getActiveVodDownload()).toBeNull();
  });

  it('never opens an existing file for writing and uses a suffixed name instead', async () => {
    const { getFileHandle } = pickFolder(fakeFolder({ 'a.mp4': 'file', 'a (1).mp4': 'directory' }));

    await runVodDownloads(files('a.mp4'), () => {});

    expect(savedNames()).toEqual(['a (2).mp4']);
    expect(getFileHandle.mock.calls.filter(([, options]) => options?.create)).toEqual([
      ['a (2).mp4', { create: true }],
    ]);
  });

  it('keeps two files with the same name apart', async () => {
    pickFolder();

    await runVodDownloads(files('a.mp4', 'a.mp4'), () => {});

    expect(savedNames()).toEqual(['a.mp4', 'a (1).mp4']);
  });

  it('counts a failure and continues with the rest', async () => {
    const folder = pickFolder();
    folder.getFileHandle.mockRejectedValueOnce(new DOMException('', 'NotAllowedError'));
    vi.mocked(downloadVod).mockRejectedValueOnce(new Error('network'));

    await expect(runVodDownloads(files('a.mp4', 'b.mp4', 'c.mp4'), () => {})).resolves.toEqual({
      done: 1,
      failed: 2,
    });
    expect(savedNames()).toEqual(['b.mp4', 'c.mp4']);
  });

  it('stops everything on cancel and leaves the earlier files alone', async () => {
    const { getFileHandle } = pickFolder();
    vi.mocked(downloadVod)
      .mockResolvedValueOnce(undefined)
      .mockImplementationOnce((_url, _handle, signal) => untilAborted(signal));

    const running = runVodDownloads(files('a.mp4', 'b.mp4', 'c.mp4'), () => {});
    await vi.waitFor(() => expect(downloadVod).toHaveBeenCalledTimes(2));
    cancelVodDownload();

    await expect(running).resolves.toBe('cancelled');
    expect(savedNames()).toEqual(['a.mp4', 'b.mp4']);
    expect(getFileHandle).not.toHaveBeenCalledWith('c.mp4');
    expect(getActiveVodDownload()).toBeNull();
  });

  it('is busy for other downloads while a batch runs', async () => {
    pickFolder();
    window.showSaveFilePicker = vi.fn();
    vi.mocked(downloadVod).mockImplementation((_url, _handle, signal) => untilAborted(signal));

    const running = runVodDownloads(files('a.mp4', 'b.mp4'), () => {});
    await vi.waitFor(() => expect(downloadVod).toHaveBeenCalled());

    await expect(runVodDownload(url(1), 'x.mp4', () => {})).resolves.toBe('busy');
    await expect(runVodDownloads(files('y.mp4'), () => {})).resolves.toBe('busy');
    expect(window.showSaveFilePicker).not.toHaveBeenCalled();
    cancelVodDownload();
    await running;
  });

  it('creates nothing when another download started while the picker was open', async () => {
    const { dir, getFileHandle } = fakeFolder();
    let pick!: (d: FileSystemDirectoryHandle) => void;
    window.showDirectoryPicker = vi.fn(() => new Promise<FileSystemDirectoryHandle>((resolve) => (pick = resolve)));
    window.showSaveFilePicker = vi.fn().mockResolvedValue({ name: 'x' });
    vi.mocked(downloadVod).mockImplementation((_url, _handle, signal) => untilAborted(signal));

    const batch = runVodDownloads(files('a.mp4'), () => {});
    const single = runVodDownload(url(1), 'x.mp4', () => {});
    await vi.waitFor(() => expect(downloadVod).toHaveBeenCalled());
    pick(dir);

    await expect(batch).resolves.toBe('busy');
    expect(getFileHandle).not.toHaveBeenCalled();
    cancelVodDownload();
    await single;
  });

  it('reports a missing or closed folder picker', async () => {
    await expect(runVodDownloads(files('a.mp4'), () => {})).resolves.toBe('unsupported');

    window.showDirectoryPicker = vi.fn().mockRejectedValue(new DOMException('', 'AbortError'));
    await expect(runVodDownloads(files('a.mp4'), () => {})).resolves.toBe('dismissed');
  });
});
