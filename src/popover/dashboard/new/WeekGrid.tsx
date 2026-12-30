import { addDays } from 'date-fns';
import { useTranslation } from 'react-i18next';

import { WEEK_DAYS } from '@/lib/dueStatus';
import type { WeekPick, WeekRow } from '@/lib/weekTable';

import { TONE_BOX } from './statusStyle';
import { formatLongDate, formatWeekday } from './taskText';

interface WeekGridProps {
  rows: WeekRow[];
  now: Date;
  pick: WeekPick;
  onPick: (pick: WeekPick) => void;
}

const GRID = 'grid grid-cols-[88px_repeat(7,minmax(0,1fr))]';
const TINT = 'bg-[#efe9e0]';

export default function WeekGrid({ rows, now, pick, onPick }: WeekGridProps) {
  const { t, i18n } = useTranslation('dashboard');
  const dates = Array.from({ length: WEEK_DAYS }, (_, i) => addDays(now, i));
  const hasPick = pick.day !== null || pick.course !== null;

  return (
    // 과목이 많으면 아래 목록을 밀어내지 않고 표 안에서 스크롤한다
    <div className="min-h-0 shrink overflow-y-auto border-b border-[#a89f94] pl-[16px] pr-[8px]">
      <div className={GRID}>
        <span />
        {dates.map((date, day) => (
          <button
            key={day}
            type="button"
            aria-pressed={pick.day === day && pick.course === null}
            aria-label={formatLongDate(date, i18n.language)}
            onClick={() => onPick({ day, course: null })}
            className={`h-[44px] cursor-pointer text-center text-[12px] leading-[1.3] ${pick.day === day ? `${TINT} font-bold` : 'font-medium'}`}
          >
            <span className="block text-[#625a52]">{formatWeekday(date, i18n.language)}</span>
            <span className="block text-[14px]">{date.getDate()}</span>
          </button>
        ))}
      </div>
      {rows.map((row) => (
        <div key={row.course} className={`${GRID} border-t border-[#d8d2ca]`}>
          <button
            type="button"
            title={row.course}
            aria-pressed={pick.course === row.course && pick.day === null}
            onClick={() => onPick({ day: null, course: row.course })}
            className={`min-h-[38px] min-w-0 cursor-pointer overflow-hidden text-ellipsis whitespace-nowrap pr-[2px] text-left text-[12px] tracking-[-0.03em] ${pick.course === row.course ? 'font-bold' : 'font-medium'}`}
          >
            {row.course}
          </button>
          {row.cells.map((marks, day) => {
            const tinted = hasPick && (pick.day === day || pick.day === null);
            const inCourse = pick.course === null || pick.course === row.course;
            const kinds = marks.map((m) => `${t(`kind.${m.kind}`)} ${m.count}`).join(', ');
            return (
              <button
                key={day}
                type="button"
                aria-label={`${row.course} ${formatLongDate(dates[day], i18n.language)} ${kinds || t('week.noItems')}`}
                onClick={() => onPick({ day, course: row.course })}
                className={`flex min-h-[38px] cursor-pointer flex-col items-center justify-center gap-[2px] py-[4px] ${tinted && inCourse ? TINT : ''}`}
              >
                {marks.map((m) => (
                  <span
                    key={m.kind}
                    className={`flex h-[21px] min-w-[21px] items-center justify-center border px-[3px] text-[12px] font-bold leading-none ${TONE_BOX[m.tone]}`}
                  >
                    {t(`mark.${m.kind}`)}
                    {m.count > 1 ? m.count : ''}
                  </span>
                ))}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
