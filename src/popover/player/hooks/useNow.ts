import { useEffect, useState } from 'react';

const TICK_MS = 1000;

/** 예상 종료 시각은 멈춰 있는 동안에도 흘러가므로 현재 시각을 상태로 둔다 */
export function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(interval);
  }, []);
  return now;
}
