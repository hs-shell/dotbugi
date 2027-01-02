import { X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import type { Notification } from '@/popover/dashboard/components/NotificationBubble';

import { toNoticeText, type NoticeTag } from './noticeText';

const AUTO_DISMISS_MS = 4000;
// 누를 것이 있으면 읽고 누를 시간을 더 준다
const ACTION_DISMISS_MS = 8000;
const MOVE_SECONDS = 0.25;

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

/**
 * 새 디자인의 알림. 돋부기 버튼 위에 오른쪽으로 맞춰 쌓는다.
 * 글자가 바뀔 때 폭이 튀지 않게 대시보드와 같은 폭으로 고정한다. 마지막 알림이 사라지는 움직임도 보이도록 비어 있을 때도 그려 둔다
 */
export default function Notices({ notifications, onDismiss, fullWidth = false }: NoticesProps) {
  const duration = useReducedMotion() ? 0 : MOVE_SECONDS;
  return (
    <div className={fullWidth ? '' : 'w-[350px]'}>
      <AnimatePresence initial={false}>
        {notifications.map((n) => (
          // 자리를 서서히 열어 위의 알림이 밀려 올라가게 한다. 사이 간격도 함께 접히도록 안쪽 여백으로 둔다
          <motion.div
            key={n.id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="pt-[6px]">
              <NoticeItem notification={n} onDismiss={onDismiss} fullWidth={fullWidth} />
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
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
      {/* 진행 중에서 결과로 바뀔 때 새 글자가 서서히 나오게 다시 그린다 */}
      <div key={notification.messageKey} className="dotbugi-notice-in flex min-w-0 flex-1 items-center self-stretch">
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
            className="dotbugi-text-button h-[38px] shrink-0 cursor-pointer border-0 bg-transparent pl-0 pr-[14px] font-bold text-white underline underline-offset-[3px]"
          >
            {button.label}
          </button>
        )}
      </div>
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
