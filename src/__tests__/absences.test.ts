import { beforeEach, describe, expect, it, vi } from 'vitest';

import { storeAbsences } from '@/lib/absences';
import type { ScrapeKind } from '@/types';
import { stubChromeStorage } from './renderHook';

const store: Record<string, unknown> = {};
const read = (courseId: string, absenceCount: number | null, failed: ScrapeKind[] = []) => ({
  courseId,
  absenceCount,
  failed,
});

beforeEach(() => {
  Object.keys(store).forEach((key) => delete store[key]);
  vi.stubGlobal('chrome', stubChromeStorage(store).chromeStub);
});

describe('storeAbsences', () => {
  it('stores read counts, including a real 0, and keeps courses that were not read', () => {
    store.absences = { '1': 1, '9': 4 };
    storeAbsences([read('1', 2), read('2', 0)]);
    expect(store.absences).toEqual({ '1': 2, '2': 0, '9': 4 });
  });

  it.each<ScrapeKind>(['vod', 'announcement'])('keeps the old value when %s failed', (kind) => {
    store.absences = { '1': 3 };
    storeAbsences([read('1', null, [kind]), read('2', null, [kind])]);
    expect(store.absences).toEqual({ '1': 3 });
  });

  it('removes the value when the page was read without a count, and never stores 0 for it', () => {
    store.absences = { '1': 3 };
    storeAbsences([read('1', null, ['assign', 'quiz']), read('2', null)]);
    expect(store.absences).toEqual({});
  });

  it('removes courses that are no longer tracked', () => {
    store.absences = { '1': 3, '2': 1 };
    storeAbsences([read('3', 5)], (id) => id === '2');
    expect(store.absences).toEqual({ '2': 1 });
  });
});
