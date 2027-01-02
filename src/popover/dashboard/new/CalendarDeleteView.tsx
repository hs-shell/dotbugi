import { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { DeletableEvents } from '@/hooks/useCalendarDelete';

import DeleteCheckbox from './DeleteCheckbox';

const FOOTER_BUTTON =
  'h-[44px] cursor-pointer border border-solid font-bold disabled:cursor-default disabled:opacity-50';

interface CalendarDeleteViewProps {
  events: DeletableEvents;
  isDeleting: boolean;
  onBack: () => void;
  onConfirm: (ids: string[]) => void;
}

/** 삭제 확인 화면. 여기에 보이고 체크된 일정만 지운다 */
export default function CalendarDeleteView({ events, isDeleting, onBack, onConfirm }: CalendarDeleteViewProps) {
  const { t, i18n } = useTranslation('dashboard');
  const [includeMarked, setIncludeMarked] = useState(true);
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const { marked, older } = events;

  const ids = [...(includeMarked ? marked : []), ...older.filter((e) => picked.has(e.id))].map((e) => e.id);
  const when = new Intl.DateTimeFormat(i18n.language, {
    month: i18n.language === 'en' ? 'short' : 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });

  const toggle = (id: string) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <>
      <header className="flex shrink-0 items-center gap-[4px] pl-[6px] pr-[16px] pt-[8px]">
        <button
          type="button"
          aria-label={t('settings.title')}
          onClick={onBack}
          className="flex h-[44px] w-[40px] shrink-0 cursor-pointer items-center justify-center"
        >
          <ChevronLeft aria-hidden size={20} strokeWidth={1.8} />
        </button>
        <h1 className="m-0 text-[19px] font-bold leading-[1.4]">{t('calendarDelete.title')}</h1>
      </header>
      <main className="min-h-0 flex-1 overflow-y-auto border-t border-[#d8d2ca]">
        {marked.length > 0 && (
          <DeleteCheckbox
            checked={includeMarked}
            disabled={isDeleting}
            onChange={() => setIncludeMarked(!includeMarked)}
            className="border-b border-[#d8d2ca] py-[14px]"
          >
            <b className="block">{t('calendarDelete.marked', { count: marked.length })}</b>
            <span className="text-[13px] text-[#625a52]">{t('calendarDelete.markedDesc')}</span>
          </DeleteCheckbox>
        )}
        {older.length > 0 && (
          <>
            <div className="px-[16px] pb-[6px] pt-[14px]">
              <b className="block">{t('calendarDelete.older', { count: older.length })}</b>
              <span className="text-[13px] text-[#625a52]">{t('calendarDelete.olderDesc')}</span>
            </div>
            {older.map((event) => (
              <DeleteCheckbox
                key={event.id}
                checked={picked.has(event.id)}
                disabled={isDeleting}
                onChange={() => toggle(event.id)}
                className="py-[8px]"
              >
                <b className="block [overflow-wrap:anywhere]">{event.summary}</b>
                <span className="text-[13px] text-[#625a52]">{when.format(new Date(event.end!.dateTime!))}</span>
              </DeleteCheckbox>
            ))}
          </>
        )}
      </main>
      <div className="shrink-0 border-t border-[#d8d2ca] px-[16px] pb-[16px] pt-[12px]">
        <p className="m-0 mb-[12px] text-[13px] text-[#625a52]">{t('calendarDelete.note')}</p>
        <div className="grid grid-cols-2 gap-[8px]">
          <button
            type="button"
            autoFocus
            disabled={isDeleting}
            onClick={onBack}
            className={`${FOOTER_BUTTON} border-[#26211c] bg-white`}
          >
            {t('common:cancel')}
          </button>
          <button
            type="button"
            disabled={isDeleting || ids.length === 0}
            onClick={() => onConfirm(ids)}
            className={`${FOOTER_BUTTON} border-[#7b2f31] bg-[#7b2f31] text-white`}
          >
            {t('calendarDelete.confirm', { count: ids.length })}
          </button>
        </div>
      </div>
    </>
  );
}
