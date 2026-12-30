import type { PointerEvent } from 'react';

const CORNERS = ['top-[-6px] cursor-nesw-resize', 'bottom-[-6px] cursor-nwse-resize'];

interface ResizeCornersProps {
  /** 끌고 있는 동안의 창 폭 */
  onResize: (windowWidth: number) => void;
  onEnd: () => void;
}

/** 창의 오른쪽 두 모서리. 왼쪽은 메뉴 버튼에 붙어 있어 움직이지 않는다 */
export default function ResizeCorners({ onResize, onEnd }: ResizeCornersProps) {
  const handleDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    // 끄는 동안 LMS 화면의 글자가 선택되지 않게
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    onResize(e.clientX - e.currentTarget.parentElement!.getBoundingClientRect().left);
  };

  return CORNERS.map((corner) => (
    <div
      key={corner}
      aria-hidden
      data-resize-corner
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onLostPointerCapture={onEnd}
      className={`absolute right-[-6px] h-[20px] w-[20px] touch-none ${corner}`}
    />
  ));
}
