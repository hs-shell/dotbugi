import { addDays } from 'date-fns';
import { type RefObject, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { WEEK_DAYS } from '@/lib/dueStatus';
import type { WeekPick, WeekRow } from '@/lib/weekTable';

import { TONE_BOX } from './statusStyle';
import { formatLongDate, formatWeekday } from './taskText';

interface WeekGridProps {
  rows: WeekRow[];
  weeks: number;
  now: Date;
  pick: WeekPick;
  /** firstDay 는 표에 보이는 첫 날짜 */
  onPick: (pick: WeekPick, firstDay: number) => void;
  onGoToWeek: (week: number) => void;
  scrollRef: RefObject<HTMLDivElement>;
  /** 지금 있거나 옮겨 가는 주 */
  position: number;
  onUserScroll: () => void;
  onScroll: (firstDay: number) => void;
}

const TINT = 'bg-[#efe9e0]';
const FIXED = 'sticky left-0 z-[1] bg-white';

export default function WeekGrid(props: WeekGridProps) {
  const { rows, weeks, now, pick, onPick, onGoToWeek, scrollRef, position, onUserScroll, onScroll } = props;
  const { t, i18n } = useTranslation('dashboard');
  const [firstDay, setFirstDay] = useState(0);
  const days = weeks * WEEK_DAYS;
  const lastFirstDay = days - WEEK_DAYS;
  const dates = Array.from({ length: days }, (_, i) => addDays(now, i));
  const hasPick = pick.day !== null || pick.course !== null;
  // 보이는 폭에 과목 칸과 7일이 꼭 맞고, 나머지 주는 오른쪽으로 이어진다
  const grid = {
    width: `calc(88px + (100% - 88px) / ${WEEK_DAYS} * ${days})`,
    gridTemplateColumns: `88px repeat(${days}, minmax(0, 1fr))`,
  };
  // 과목 칸 밑으로 지나간 칸은 숨긴다. 화면 배율에 따라 왼쪽 끝에 가는 선으로 비친다
  const passed = (day: number) => (day < firstDay - 1 ? 'invisible' : '');

  const arrow = (label: string, week: number, path: string) => (
    <button
      type="button"
      aria-label={label}
      disabled={week < 0 || week >= weeks}
      onClick={() => onGoToWeek(week)}
      className="flex h-[44px] w-[36px] cursor-pointer items-center justify-center first:-ml-[8px] disabled:cursor-default disabled:text-[#cfc8be]"
    >
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={path} />
      </svg>
    </button>
  );

  return (
    // 과목이 많아도 아래 목록이 절반은 남도록 표는 그 안에서 위아래로 스크롤한다
    <div className="flex max-h-[50%] min-h-0 shrink flex-col border-b border-[#a89f94] pl-[16px] pr-[8px]">
      <div
        ref={scrollRef}
        onScroll={({ currentTarget: el }) => {
          const hidden = el.scrollWidth - el.clientWidth;
          if (hidden <= 0) return;
          const first = Math.round((el.scrollLeft / hidden) * lastFirstDay);
          setFirstDay(first);
          onScroll(first);
        }}
        onWheel={onUserScroll}
        onPointerDown={onUserScroll}
        onTouchMove={onUserScroll}
        onKeyDown={onUserScroll}
        className="snap-x snap-mandatory scroll-pl-[88px] overflow-auto overscroll-x-contain [&::-webkit-scrollbar]:h-0"
      >
        <div className="sticky top-0 z-[2] grid bg-white" style={grid}>
          {/* 화살표를 누른 것은 표를 직접 민 것이 아니다. 움직이는 중에 또 눌러도 옮겨 갈 주를 지킨다 */}
          <span className={`flex ${FIXED}`} onPointerDown={(event) => event.stopPropagation()}>
            {arrow(t('week.goPrev'), Math.ceil(position) - 1, 'M14.5 5l-7 7 7 7')}
            {arrow(t('week.goNext'), Math.floor(position) + 1, 'M9.5 5l7 7-7 7')}
          </span>
          {dates.map((date, day) => (
            <button
              key={day}
              type="button"
              aria-pressed={pick.day === day && pick.course === null}
              aria-label={formatLongDate(date, i18n.language)}
              onClick={() => onPick({ day, course: null }, firstDay)}
              className={`h-[44px] cursor-pointer snap-start text-center text-[12px] leading-[1.3] ${passed(day)} ${pick.day === day ? `${TINT} font-bold` : 'font-medium'}`}
            >
              <span className="block text-[#625a52]">{formatWeekday(date, i18n.language)}</span>
              <span className="block text-[14px]">
                {day > 0 && date.getDate() === 1 ? `${date.getMonth() + 1}/1` : date.getDate()}
              </span>
            </button>
          ))}
        </div>
        {rows.map((row) => (
          <div key={row.course} className="grid border-t border-[#d8d2ca]" style={grid}>
            <button
              type="button"
              title={row.course}
              aria-pressed={pick.course === row.course && pick.day === null}
              onClick={() => onPick({ day: null, course: row.course }, firstDay)}
              className={`min-h-[38px] min-w-0 cursor-pointer overflow-hidden text-ellipsis whitespace-nowrap pr-[2px] text-left text-[12px] tracking-[-0.03em] ${FIXED} ${pick.course === row.course ? 'font-bold' : 'font-medium'}`}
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
                  onClick={() => onPick({ day, course: row.course }, firstDay)}
                  className={`flex min-h-[38px] cursor-pointer flex-col items-center justify-center gap-[2px] py-[4px] ${passed(day)} ${tinted && inCourse ? TINT : ''}`}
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
    </div>
  );
}
