import { useEffect, useRef } from 'react';

/** 지금 영상이 목록 밖에 있으면 보이는 곳으로 */
export function useScrollToCurrent(isCurrent: boolean) {
  const ref = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    if (isCurrent) ref.current?.scrollIntoView({ block: 'nearest' });
  }, [isCurrent]);
  return ref;
}
