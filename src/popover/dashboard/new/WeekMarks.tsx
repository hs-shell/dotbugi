import { useTranslation } from 'react-i18next';

import type { TaskTone } from '@/lib/dueStatus';
import type { WeekMark } from '@/lib/weekTable';

import { TONE_BOX } from './statusStyle';
import { MARK_STEP } from './weekRowHeight';

const URGENCY: Record<TaskTone, number> = { soon: 0, left: 1, done: 2 };
const CENTER = 'absolute left-1/2 top-1/2 transition-[transform,opacity] duration-200 motion-reduce:transition-none';
const BOX = `${CENTER} flex h-[21px] min-w-[21px] items-center justify-center border px-[3px] text-[12px] font-bold leading-none`;
const at = (x: number, y: number) => `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`;

/** 표 한 칸의 표시. 펼치면 종류별로 세우고, 접으면 급한 것을 맨 앞에 두고 겹쳐 전체 개수를 붙인다 */
export default function WeekMarks({ marks, isOpen }: { marks: WeekMark[]; isOpen: boolean }) {
  const { t } = useTranslation('dashboard');
  const total = marks.reduce((sum, mark) => sum + mark.count, 0);
  const byUrgency = [...marks].sort((a, b) => URGENCY[a.tone] - URGENCY[b.tone]);
  const isStacked = !isOpen && total > 1;

  const place = (mark: WeekMark, index: number) => {
    if (isOpen) return { transform: at(0, (index - (marks.length - 1) / 2) * MARK_STEP), zIndex: 1 };
    const depth = byUrgency.indexOf(mark);
    if (depth === 0) return { transform: isStacked ? at(-4, 1) : at(0, 0), zIndex: 3 };
    // 뒤에는 한 장만 비친다
    return { transform: at(0, -2), zIndex: 3 - depth, opacity: depth === 1 ? 1 : 0 };
  };

  return (
    <>
      {marks.map((mark, index) => (
        <span
          key={mark.kind}
          data-mark={mark.kind}
          className={`${BOX} ${TONE_BOX[mark.tone]}`}
          style={place(mark, index)}
        >
          {t(`mark.${mark.kind}`)}
          {isOpen && mark.count > 1 ? mark.count : ''}
        </span>
      ))}
      {/* 한 종류만 여러 개여도 겹쳐 보이게 빈 장을 뒤에 둔다 */}
      {isStacked && marks.length === 1 && (
        <span className={`${BOX} ${TONE_BOX[marks[0].tone]}`} style={{ transform: at(0, -2), zIndex: 2 }} />
      )}
      {total > 1 && (
        <span
          data-total
          className={`${CENTER} z-[4] flex h-[13px] min-w-[13px] items-center justify-center bg-[#26211c] px-[2px] text-[10px] font-bold leading-none text-white shadow-[0_0_0_1px_#ffffff] ${isOpen ? 'opacity-0' : ''}`}
          style={{ transform: 'translate(4px, 0)' }}
        >
          {total}
        </span>
      )}
    </>
  );
}
