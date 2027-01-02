import { act } from 'react';
import { afterEach, expect, it, vi } from 'vitest';

import { useViewState } from '@/popover/dashboard/new/useViewState';

import { renderHook } from './renderHook';

afterEach(() => void vi.useRealTimers());

it('shows only the undated tasks after View, and highlights them for a moment', async () => {
  vi.useFakeTimers();
  const { result, rerender } = await renderHook(useViewState, 0);
  await act(async () => {
    result.current.setScreen('settings');
    result.current.setQuery('os');
    result.current.setKind('quiz');
    result.current.setFilter({ courses: ['OS'], due: ['dated'], status: ['done'] });
  });
  expect(result.current.highlightUndated).toBe(false);

  await rerender(1);
  expect(result.current).toMatchObject({
    screen: 'list',
    query: '',
    kind: 'all',
    filter: { courses: [], due: ['undated'], status: [] },
    highlightUndated: true,
  });

  await act(async () => vi.advanceTimersByTime(2500));
  expect(result.current.highlightUndated).toBe(false);
  expect(result.current.filter.due).toEqual(['undated']);
});
