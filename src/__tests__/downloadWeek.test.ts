import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { runWeekDownload } from '@/lib/materials/downloadWeek';
import { saveMaterial } from '@/lib/materials/downloadMaterials';
import { cancelVodDownload, getActiveVodDownload, getSavedCmids, isDownloading } from '@/lib/vodDownload/controller';
import { downloadVod } from '@/lib/vodDownload/download';

vi.mock('@/lib/logger', () => ({ logger: { general: { warn: vi.fn() } } }));
vi.mock('@/lib/materials/downloadMaterials', () => ({ saveMaterial: vi.fn() }));
vi.mock('@/lib/vodDownload/download', () => ({ downloadVod: vi.fn(), removeFile: vi.fn() }));
vi.mock('@/lib/vodDownload/freeFile', () => ({ createFreeFile: vi.fn(async (_dir, name) => ({ name })) }));

const vod = (id: number) => ({
  vodUrl: `https://learn.hansung.ac.kr/mod/vod/view.php?id=${id}`,
  fileName: `${id}.mp4`,
});
const material = (id: number) => ({ url: `https://learn.hansung.ac.kr/mod/ubfile/view.php?id=${id}`, title: `${id}` });

const picker = vi.fn();
beforeEach(() => {
  vi.resetAllMocks();
  picker.mockResolvedValue({});
  vi.stubGlobal('showDirectoryPicker', picker);
});
afterEach(() => vi.unstubAllGlobals());

describe('runWeekDownload', () => {
  it('asks for the folder once and saves materials first, then lectures', async () => {
    const order: string[] = [];
    const progress: number[] = [];
    vi.mocked(saveMaterial).mockImplementation(async ({ title }) => void order.push(title));
    vi.mocked(downloadVod).mockImplementation(async (url) => {
      order.push(url.slice(-3));
      expect(getActiveVodDownload()).toMatchObject({ vodUrl: url, batch: { total: 3 } });
    });

    const result = await runWeekDownload([vod(201), vod(202)], [material(203)], (index) => progress.push(index));

    expect(result).toEqual({ done: 3, failed: 0 });
    expect(picker).toHaveBeenCalledOnce();
    expect(order).toEqual(['203', '201', '202']);
    expect(progress).toEqual([1, 2, 3]);
    expect(getSavedCmids().has('201')).toBe(true);
    expect(isDownloading()).toBe(false);
  });

  it('keeps going when one of them fails', async () => {
    vi.mocked(saveMaterial).mockRejectedValue(new Error('x'));
    vi.mocked(downloadVod).mockRejectedValueOnce(new Error('x'));

    expect(await runWeekDownload([vod(1), vod(2)], [material(3)], vi.fn())).toEqual({ done: 1, failed: 2 });
  });

  it('stops everything when cancelled', async () => {
    vi.mocked(saveMaterial).mockImplementation(async (_material, _dir, signal) => {
      cancelVodDownload();
      signal.throwIfAborted();
    });

    expect(await runWeekDownload([vod(1)], [material(2)], vi.fn())).toBe('cancelled');
    expect(downloadVod).not.toHaveBeenCalled();
  });

  it('does nothing when the folder dialog is closed', async () => {
    picker.mockRejectedValue(new DOMException('', 'AbortError'));

    expect(await runWeekDownload([vod(1)], [material(2)], vi.fn())).toBe('dismissed');
    expect(isDownloading()).toBe(false);
  });
});
