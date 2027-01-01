import { X } from 'lucide-react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import type { Notification } from '@/popover/dashboard/components/NotificationBubble';

import { toNoticeText, type NoticeTag } from './noticeText';

const AUTO_DISMISS_MS = 4000;
// 누를 것이 있으면 읽고 누를 시간을 더 준다
const ACTION_DISMISS_MS = 8000;

const TAG_COLORS: Record<NoticeTag, string> = {
  done: 'bg-[#dcebe0] text-[#1f5c36]',
  failed: 'bg-[#7b2f31] text-white',
  expired: 'bg-[#7b2f31] text-white',
  refresh: 'bg-[#efe9e0] text-[#26211c]',
  latest: 'bg-[#d8d5d1] text-[#26211c]',
  skipped: 'bg-[#d8d5d1] text-[#26211c]',
};

interface NoticesProps {
  notifications: Notification[];
  onDismiss: (id: string) => void;
  /** 사이드 패널: 되돌리기 알림처럼 줄을 꽉 채운다 */
  fullWidth?: boolean;
}

/** 새 디자인의 알림. 돋부기 버튼 위에 오른쪽으로 맞춰 쌓고, 여러 개면 가장 긴 것에 폭을 맞춘다 */
export default function Notices({ notifications, onDismiss, fullWidth = false }: NoticesProps) {
  return (
    <div className={`grid grid-cols-1 gap-[6px] ${fullWidth ? '' : 'w-max max-w-[340px]'}`}>
      {notifications.map((n) => (
        <NoticeItem key={n.id} notification={n} onDismiss={onDismiss} fullWidth={fullWidth} />
      ))}
    </div>
  );
}

interface NoticeItemProps {
  notification: Notification;
  onDismiss: (id: string) => void;
  fullWidth: boolean;
}

function NoticeItem({ notification, onDismiss, fullWidth }: NoticeItemProps) {
  const { t, i18n } = useTranslation('common');
  const { id, type, autoDismiss, retry, action, progress, cancel } = notification;
  // 진행 중이 끝난 알림에도 값이 남아 있다
  const running = type === 'loading' ? progress : undefined;
  const hasAction = action !== undefined;

  useEffect(() => {
    // 다시 시도가 있는 알림은 누를 때까지 남긴다
    if (!autoDismiss || retry) return;
    const timer = setTimeout(() => onDismiss(id), hasAction ? ACTION_DISMISS_MS : AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [id, autoDismiss, retry, hasAction, onDismiss]);

  const { tag, key, params } = toNoticeText(notification);
  const button = retry
    ? {
        label: t('notice.retry'),
        onClick: () => {
          onDismiss(id);
          retry();
        },
      }
    : running && cancel
      ? { label: t('cancel'), onClick: cancel }
      : action && { label: t(action.labelKey), onClick: action.onClick };

  return (
    <div
      role="status"
      className={`relative flex ${fullWidth ? 'h-[44px]' : 'h-[40px]'} items-center overflow-hidden border border-solid border-[#26211c] bg-[#26211c] text-[13px] font-medium leading-none text-white tabular-nums ${i18n.language === 'ko' ? '[word-break:keep-all]' : ''}`}
    >
      {tag && (
        <span className={`flex shrink-0 items-center self-stretch px-[11px] font-bold ${TAG_COLORS[tag]}`}>
          {t(`notice.tag.${tag}`)}
        </span>
      )}
      <span className="flex min-w-0 flex-1 px-[14px] py-[2px]">
        <span className="truncate">{t(key, params)}</span>
        {running && <span className="shrink-0 whitespace-pre">{` ${running.done}/${running.total}`}</span>}
      </span>
      {button && (
        <button
          type="button"
          onClick={button.onClick}
          className="h-[38px] shrink-0 cursor-pointer border-0 bg-transparent pl-0 pr-[14px] font-bold text-white underline underline-offset-[3px] outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-white"
        >
          {button.label}
        </button>
      )}
      {/* 저절로 사라지지 않는 알림 중 로그인 만료는 다시 로그인할 때까지 남긴다 */}
      {retry && (
        <button
          type="button"
          aria-label={t('close')}
          onClick={() => onDismiss(id)}
          className="flex w-[36px] shrink-0 self-stretch cursor-pointer items-center justify-center border-0 border-l border-solid border-[#625a52] bg-transparent p-0 text-white outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-white"
        >
          <X aria-hidden size={16} strokeWidth={2} />
        </button>
      )}
      {type === 'loading' &&
        (running ? (
          <span
            aria-hidden
            className="absolute bottom-0 left-0 h-[3px] bg-[#e39a94] transition-[width] duration-300 motion-reduce:transition-none"
            style={{ width: `${(running.done / running.total) * 100}%` }}
          />
        ) : (
          <span aria-hidden className="dotbugi-run absolute bottom-0 h-[3px] bg-[#e39a94]" />
        ))}
    </div>
  );
}
