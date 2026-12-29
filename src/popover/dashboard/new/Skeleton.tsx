import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

/** 글자가 들어올 자리. 크기는 px */
const Block = ({ w, h }: { w: number; h: number }) => (
  <span className="block max-w-full shrink-0 bg-[#efe9e0]" style={{ width: w, height: h }} />
);

function Frame({ children }: { children: ReactNode }) {
  const { t } = useTranslation('common');
  return (
    <div role="status" aria-label={t('refreshing')} className="min-h-0 flex-1 overflow-hidden">
      <div aria-hidden className="animate-pulse motion-reduce:animate-none">
        {children}
      </div>
    </div>
  );
}

const Heading = () => (
  <div className="flex gap-[8px] px-[16px] pb-[7px] pt-[17px]">
    <Block w={30} h={13} />
    <Block w={84} h={13} />
  </div>
);

const Row = ({ title, course, note = false }: { title: number; course: number; note?: boolean }) => (
  <div className="grid min-h-[56px] grid-cols-[44px_minmax(0,1fr)_auto] content-start gap-x-[10px] px-[16px] pt-[11px]">
    <Block w={38} h={13} />
    <div className="min-w-0">
      <Block w={title} h={15} />
      <div className="mt-[6px] flex gap-[5px]">
        <Block w={26} h={14} />
        <Block w={course} h={14} />
      </div>
    </div>
    {note && <Block w={66} h={12} />}
  </div>
);

/** 목록을 처음 불러오는 동안 같은 모양으로 자리를 잡아 둔다 */
export function ListSkeleton() {
  return (
    <Frame>
      <Heading />
      <Row title={112} course={62} note />
      <Row title={88} course={48} note />
      <Heading />
      <Row title={130} course={48} />
      <Heading />
      <Row title={96} course={62} />
      <Row title={120} course={56} />
    </Frame>
  );
}

const WEEK_ROW = 'grid grid-cols-[88px_repeat(7,minmax(0,1fr))] items-center pl-[16px] pr-[8px]';
// 과목별로 표시가 있을 법한 날
const WEEK_MARKS = [[0, 4], [1], [2, 6], [4]];

/** 주간 표를 처음 불러오는 동안의 자리 */
export function WeekSkeleton() {
  return (
    <Frame>
      <div className={`${WEEK_ROW} h-[44px] justify-items-center`}>
        <span />
        {Array.from({ length: 7 }, (_, day) => (
          <Block key={day} w={18} h={28} />
        ))}
      </div>
      {WEEK_MARKS.map((days, i) => (
        <div key={i} className={`${WEEK_ROW} h-[39px] justify-items-center border-t border-[#d8d2ca]`}>
          <span className="justify-self-start">
            <Block w={60} h={12} />
          </span>
          {Array.from({ length: 7 }, (_, day) => (
            <span key={day}>{days.includes(day) && <Block w={21} h={21} />}</span>
          ))}
        </div>
      ))}
      <div className="border-t border-[#a89f94] px-[16px] pb-[7px] pt-[17px]">
        <Block w={70} h={14} />
      </div>
      <Row title={112} course={62} note />
      <Row title={88} course={48} note />
    </Frame>
  );
}
