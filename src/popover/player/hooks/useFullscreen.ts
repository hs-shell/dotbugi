import { useCallback, useEffect, useState } from 'react';

import { logger } from '@/lib/logger';

/** setFrame 을 ref 로 단 요소 전체를 전체화면으로. Esc 처럼 버튼 밖에서 나가는 경우도 따라간다 */
export function useFullscreen() {
  const [element, setElement] = useState<HTMLDivElement | null>(null);
  const [isFull, setIsFull] = useState(false);
  const [isRefused, setIsRefused] = useState(false);

  // Shadow DOM 안의 fullscreenchange 는 document 까지 올라오지 않아 요소에서 듣는다
  useEffect(() => {
    if (!element) return;
    const sync = () => setIsFull(element.matches(':fullscreen'));
    element.addEventListener('fullscreenchange', sync);
    return () => element.removeEventListener('fullscreenchange', sync);
  }, [element]);

  const exit = useCallback(() => {
    document.exitFullscreen().catch((e) => logger.player.warn('Exit fullscreen failed:', e));
  }, []);

  const toggle = () => {
    if (isFull) return exit();
    setIsRefused(false);
    element?.requestFullscreen().catch((e) => {
      logger.player.warn('Fullscreen refused:', e);
      setIsRefused(true);
    });
  };

  return { setFrame: setElement, isFull, isRefused, toggle, exit };
}
