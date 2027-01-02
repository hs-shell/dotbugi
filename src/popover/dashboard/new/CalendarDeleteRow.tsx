import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import type { CalendarDelete, DeletableEvents } from '@/hooks/useCalendarDelete';

import { ROW_CLASS } from './SettingsRow';

interface CalendarDeleteRowProps {
  cleanup: CalendarDelete;
  onOpen: (events: DeletableEvents) => void;
}

/** 설정을 열면 지울 일정을 찾는다. 지울 것이 있거나 확인에 실패했을 때만 줄이 보인다 */
export default function CalendarDeleteRow({ cleanup, onOpen }: CalendarDeleteRowProps) {
  const { t } = useTranslation('dashboard');
  const { events, searchFailed, isDeleting, search } = cleanup;

  useEffect(() => {
    // 지우는 중에 다시 찾으면 곧 틀릴 개수가 보인다. 끝나면 다시 찾는다
    if (!isDeleting) search();
  }, [search, isDeleting]);

  // 표시가 있는 일정이 없으면 확인이 필요한 일정의 수를 보여준다
  const count = events ? events.marked.length || events.older.length : 0;
  if (!searchFailed && count === 0) return null;

  return (
    <button
      type="button"
      onClick={() => (events ? onOpen(events) : search())}
      className={`${ROW_CLASS} cursor-pointer text-left`}
    >
      <span>{t('calendarDelete.title')}</span>
      <span className={`shrink-0 ${searchFailed ? 'text-[#7b2f31]' : 'text-[#625a52]'}`}>
        {searchFailed ? t('calendarDelete.failed') : t('done.count', { count })}
      </span>
    </button>
  );
}
