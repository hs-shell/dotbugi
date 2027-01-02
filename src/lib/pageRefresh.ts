import { useSyncExternalStore } from 'react';

import { REFRESH_REQUEST_KEY } from '@/lib/autoRefreshSetting';
import { LMS_ORIGIN } from '@/lib/lmsUrl';

/** 메인 페이지 대시보드의 새로고침. 플레이어는 따로 그려지는 React 트리라 props 로 받을 수 없어 여기로 건넨다 */
export interface PageRefresh {
  isPending: boolean;
  isError: boolean;
  refreshTime: number | null;
  /** 표시하는 과목이 없으면 가져올 것이 없어 새로고침이 시작되지 않는다 */
  hasCourses: boolean;
  run: () => void;
}

let current: PageRefresh | null = null;
const listeners = new Set<() => void>();

export function publishPageRefresh(next: PageRefresh | null): void {
  current = next;
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

/** 대시보드가 없는 페이지에서는 null */
export const usePageRefresh = () => useSyncExternalStore(subscribe, () => current);

/** 대시보드가 없는 페이지에서: 메인 페이지로 가서 새로고침한다 */
export function refreshOnMainPage(): void {
  sessionStorage.setItem(REFRESH_REQUEST_KEY, '1');
  location.href = `${LMS_ORIGIN}/`;
}
