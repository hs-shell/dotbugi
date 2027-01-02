import type { PointerEvent } from 'react';

import type { PlayerSize } from '@/lib/playerSize';

// 모서리가 변 위에 오도록 마지막에 둔다
const HANDLES = [
  { side: 'right', place: 'right-[-6px] inset-y-0 w-[10px] cursor-ew-resize' },
  { side: 'bottom', place: 'bottom-[-6px] inset-x-0 h-[10px] cursor-ns-resize' },
  { side: 'corner', place: 'bottom-[-6px] right-[-6px] h-[20px] w-[20px] cursor-nwse-resize' },
];

interface ResizeHandlesProps {
  /** 끌고 있는 동안의 창 크기. 끄는 방향의 값만 준다 */
  onResize: (size: Partial<PlayerSize>) => void;
  onEnd: () => void;
}

/** 창의 오른쪽·아래쪽 변과 그 모서리. 왼쪽 위는 메뉴 버튼에 붙어 있어 움직이지 않는다 */
export default function ResizeHandles({ onResize, onEnd }: ResizeHandlesProps) {
  const handleDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    // 끄는 동안 LMS 화면의 글자가 선택되지 않게
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const handleMove = (e: PointerEvent<HTMLDivElement>, side: string) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const { left, top } = e.currentTarget.parentElement!.getBoundingClientRect();
    onResize({
      ...(side !== 'bottom' && { width: e.clientX - left }),
      ...(side !== 'right' && { height: e.clientY - top }),
    });
  };

  return HANDLES.map(({ side, place }) => (
    <div
      key={side}
      aria-hidden
      onPointerDown={handleDown}
      onPointerMove={(e) => handleMove(e, side)}
      onLostPointerCapture={onEnd}
      className={`absolute touch-none ${place}`}
    />
  ));
}
