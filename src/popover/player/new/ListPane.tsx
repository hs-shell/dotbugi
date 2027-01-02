import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import ListToggle from './ListToggle';

const PANEL = 'absolute inset-y-0 right-0 flex flex-col transition-[opacity,visibility] motion-reduce:transition-none';
// 글자가 겹쳐 보이지 않게 먼저 사라진 뒤에 나타난다
const shown = (isShown: boolean) =>
  isShown ? 'visible opacity-100 delay-75 duration-150' : 'invisible opacity-0 duration-75';

interface ListPaneProps {
  isOpen: boolean;
  onToggle: () => void;
  list: ReactNode;
  rail: ReactNode;
}

/**
 * 창 안에서 폭만 바뀌며 접히고 펴지는 목록 자리.
 * 안쪽 폭은 미리 정해 둬서(cqw) 움직이는 동안 글자가 다시 줄바꿈되지 않는다.
 * 바깥 폭까지 cqw 로 쓰면 창 크기를 끄는 동안에도 전환이 걸려 늦게 따라온다
 */
export default function ListPane({ isOpen, onToggle, list, rail }: ListPaneProps) {
  const { t } = useTranslation('player');
  return (
    // 목록이 길어도 창 높이를 늘리지 않게 내용은 absolute 로 채운다
    <aside
      aria-label={t('lectureList')}
      className={`relative shrink-0 overflow-hidden border-l border-[#d8d2ca] transition-[width] duration-200 ease-out motion-reduce:transition-none ${
        isOpen ? 'w-[clamp(170px,34%,300px)]' : 'w-[60px]'
      }`}
    >
      <div className={`${PANEL} w-[clamp(170px,34cqw,300px)] ${shown(isOpen)}`}>{list}</div>
      <div className={`${PANEL} w-[60px] ${shown(!isOpen)}`}>{rail}</div>
      {/* 접고 펴는 동안 버튼은 제자리에 있다 */}
      <div className="absolute right-[10px] top-[6px]">
        <ListToggle open={isOpen} onClick={onToggle} />
      </div>
    </aside>
  );
}
