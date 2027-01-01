import type { Notification } from '@/popover/dashboard/components/NotificationBubble';

export type NoticeTag = 'done' | 'failed' | 'expired' | 'refresh' | 'latest' | 'skipped';

interface NoticeText {
  tag: NoticeTag | null;
  key: string;
  params?: Record<string, string | number>;
}

/** 이전 디자인의 문구 키를 새 디자인의 "상태 + 무엇" 문구로 바꾼다 */
const NOTICES: Record<string, [NoticeTag | null, string]> = {
  refreshing: ['refresh', 'investigating'],
  refreshCancelled: [null, 'refreshCancelled'],
  refreshCancelledManual: [null, 'refreshCancelledManual'],
  'autoRefresh.pausedToday': [null, 'pausedToday'],
  refreshSuccess: ['done', 'refresh'],
  'autoRefresh.banner.error': ['failed', 'refresh'],
  'courses.adding': [null, 'courseAdding'],
  'courses.added': ['done', 'courseAdd'],
  'courses.removed': ['done', 'courseRemove'],
  'calendar.loginSuccess': ['done', 'calendarLogin'],
  'calendar.loginFailed': ['failed', 'calendarLogin'],
  'calendar.syncing': [null, 'syncing'],
  'calendar.syncSuccess': ['done', 'eventsAdded'],
  'calendar.syncNoNew': ['latest', 'noNewEvents'],
  'calendar.undatedSkipped': ['skipped', 'undatedSkipped'],
  'calendar.syncPartial': ['failed', 'eventsPartial'],
  'calendar.syncFailed': ['failed', 'eventsFailed'],
  'calendar.deleting': [null, 'deleting'],
  'calendar.deleteSuccess': ['done', 'eventsDeleted'],
  'calendar.deletePartial': ['failed', 'eventsLeft'],
  'calendar.tokenExpired': ['expired', 'calendarLogin'],
  'vodDownload.started': [null, 'downloading'],
  'vodDownload.done': ['done', 'download'],
  'vodDownload.cancelled': [null, 'downloadCancelled'],
  'vodDownload.busy': [null, 'downloadBusy'],
  'vodDownload.failed': ['failed', 'download'],
  'vodDownload.encrypted': ['failed', 'encrypted'],
  'vodDownload.unsupported': ['failed', 'unsupported'],
  'vodDownload.allDone': ['done', 'downloads'],
  'vodDownload.partial': ['failed', 'downloadsPartial'],
};

export function toNoticeText({ messageKey, messageParams }: Notification): NoticeText {
  // 어느 과목을 읽는지 알기 전
  if (messageKey === 'refreshing' && !messageParams) return { tag: null, key: 'notice.refreshing' };
  const [tag, name] = NOTICES[messageKey];
  // "일정 5개 중 1개" 의 전체 수는 더한 값이다
  const params =
    messageKey === 'calendar.syncPartial'
      ? { ...messageParams, total: Number(messageParams?.added) + Number(messageParams?.failed) }
      : messageParams;
  return { tag, key: `notice.${name}`, params };
}
