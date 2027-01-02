import { act } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useHiddenTasks } from '@/hooks/useHiddenTasks';
import { renderHook, stubChromeStorage } from './renderHook';

const store: Record<string, unknown> = {};
let emitChange: ReturnType<typeof stubChromeStorage>['emitChange'];

beforeEach(() => {
  Object.keys(store).forEach((k) => delete store[k]);
  const stub = stubChromeStorage(store);
  emitChange = stub.emitChange;
  vi.stubGlobal('chrome', stub.chromeStub);
});

describe('useHiddenTasks', () => {
  it('저장된 숨김 목록을 불러온다', async () => {
    store.hiddenTaskUrls = ['a'];
    const { result } = await renderHook(useHiddenTasks, undefined);
    expect(result.current.isHidden('a')).toBe(true);
    expect(result.current.isHidden('b')).toBe(false);
  });

  it('숨기기·여러 개 숨기기·되돌리기가 상태와 저장소에 함께 반영된다', async () => {
    const { result } = await renderHook(useHiddenTasks, undefined);

    await act(async () => result.current.hideTask('a'));
    await act(async () => result.current.hideTasks(['b', 'c', 'a']));
    expect([...result.current.hiddenUrls]).toEqual(['a', 'b', 'c']);
    expect(store.hiddenTaskUrls).toEqual(['a', 'b', 'c']);

    await act(async () => result.current.unhideTask('b'));
    expect(result.current.isHidden('b')).toBe(false);
    expect(store.hiddenTaskUrls).toEqual(['a', 'c']);
  });

  it('follows changes made by another context', async () => {
    const { result } = await renderHook(useHiddenTasks, undefined);

    await emitChange({ hiddenTaskUrls: { newValue: ['x'] } });
    expect([...result.current.hiddenUrls]).toEqual(['x']);

    await emitChange({ hiddenTaskUrls: { newValue: undefined } });
    expect([...result.current.hiddenUrls]).toEqual([]);
  });

  it('applies only its own change to the stored list', async () => {
    store.hiddenTaskUrls = ['a'];
    const { result } = await renderHook(useHiddenTasks, undefined);
    // 다른 컨텍스트가 그사이 b 를 숨기고 이벤트는 아직 오지 않은 상태
    store.hiddenTaskUrls = ['a', 'b'];

    await act(async () => result.current.hideTask('c'));
    expect(store.hiddenTaskUrls).toEqual(['a', 'b', 'c']);

    store.hiddenTaskUrls = ['a', 'b', 'c', 'd'];
    await act(async () => result.current.unhideTask('a'));
    expect(store.hiddenTaskUrls).toEqual(['b', 'c', 'd']);
  });

  it('updates the UI at once and keeps both of two quick clicks', async () => {
    const get = chrome.storage.local.get.bind(chrome.storage.local);
    const { result } = await renderHook(useHiddenTasks, undefined);
    // 실제 chrome 처럼 읽기 콜백을 나중에 부른다. 값은 호출 시점이 아니라 처리 시점의 저장소다
    vi.spyOn(chrome.storage.local, 'get').mockImplementation(((keys: string[], cb: (r: object) => void) => {
      setTimeout(() => get(keys, cb), 5);
    }) as never);

    await act(async () => {
      result.current.hideTask('a');
      result.current.hideTask('b');
    });
    expect([...result.current.hiddenUrls]).toEqual(['a', 'b']);

    await act(() => new Promise((resolve) => setTimeout(resolve, 30)));
    expect(store.hiddenTaskUrls).toEqual(['a', 'b']);
  });
});
