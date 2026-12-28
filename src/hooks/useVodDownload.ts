import { useCallback, useSyncExternalStore } from 'react';

import {
  cancelVodDownload,
  getActiveVodDownload,
  getSavedCmids,
  runVodDownload,
  runVodDownloads,
  subscribeVodDownload,
  type ActiveVodDownload,
} from '@/lib/vodDownload/controller';
import { toCmid } from '@/lib/vodDownload/extractM3u8';
import { toVodFileName } from '@/lib/vodDownload/fileName';
import type { Notification } from '@/popover/dashboard/components/NotificationBubble';
import type { Vod } from '@/types';

export interface VodDownloadState {
  /** 받고 있는 VOD 의 url — 강의 페이지 버튼에서 시작한 것도 포함 (한 번에 하나) */
  activeUrl: string | null;
  percent: number;
  /** 여러 개를 받는 중이면 몇 번째인지 */
  batch: ActiveVodDownload['batch'];
  /** 이번 페이지에서 받기를 마쳤는지 (새로 고칠 때까지 체크 표시) */
  isSaved: (vod: Vod) => boolean;
  start: (vod: Vod) => void;
  /** 폴더를 한 번 골라 차례로 받는다 */
  startAll: (vods: Vod[]) => void;
  cancel: () => void;
}

const toFileName = (vod: Vod) => toVodFileName([vod.courseTitle, vod.subject, vod.title]);

/** VOD 다운로드 진행 상태 — 대시보드 탭을 옮겨도 이어지도록 항상 마운트된 Dashboard 에서 쓴다 */
export function useVodDownload(
  notify: (n: Omit<Notification, 'id'>) => void,
  /** 새 디자인은 대시보드의 막대가 알려 주므로 시작 알림을 띄우지 않는다 */
  announceStart: boolean
): VodDownloadState {
  const active = useSyncExternalStore(subscribeVodDownload, getActiveVodDownload);
  const savedCmids = useSyncExternalStore(subscribeVodDownload, getSavedCmids);

  const start = useCallback(
    async (vod: Vod) => {
      const result = await runVodDownload(vod.url, toFileName(vod), (ratio) => {
        if (ratio === 0 && announceStart)
          notify({ type: 'loading', messageKey: 'vodDownload.started', autoDismiss: true });
      });
      if (result === 'dismissed') return;
      const type = result === 'done' ? 'success' : result === 'cancelled' || result === 'busy' ? 'warning' : 'error';
      notify({ type, messageKey: `vodDownload.${result}`, autoDismiss: true });
    },
    [notify, announceStart]
  );

  const startAll = useCallback(
    async (vods: Vod[]) => {
      const files = vods.map((vod) => ({ vodUrl: vod.url, fileName: toFileName(vod) }));
      const result = await runVodDownloads(files);
      if (result === 'dismissed') return;
      if (typeof result === 'string') {
        const type = result === 'unsupported' ? 'error' : 'warning';
        notify({ type, messageKey: `vodDownload.${result}`, autoDismiss: true });
        return;
      }
      const { done, failed } = result;
      notify(
        failed
          ? {
              type: 'error',
              messageKey: 'vodDownload.partial',
              messageParams: { failed, total: files.length },
              autoDismiss: true,
            }
          : { type: 'success', messageKey: 'vodDownload.allDone', messageParams: { count: done }, autoDismiss: true }
      );
    },
    [notify]
  );

  const isSaved = useCallback((vod: Vod) => savedCmids.has(toCmid(vod.url) ?? ''), [savedCmids]);

  return {
    activeUrl: active?.vodUrl ?? null,
    percent: active?.percent ?? 0,
    batch: active?.batch,
    isSaved,
    start,
    startAll,
    cancel: cancelVodDownload,
  };
}
