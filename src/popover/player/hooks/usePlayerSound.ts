import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

import { readTabMuted, requestTabMute } from '@/lib/tabMute';

import { LISTEN_VOLUME, QUIET_VOLUME } from './useVideoControl';

const CHECK_MS = 3_000;

/** 음소거와 음량. videoVolume 을 영상에 넣는다. canListen 이 false 면(이전 디자인) 항상 음소거 */
export function usePlayerSound(isPlaying: boolean, canListen: boolean) {
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolume] = useState(LISTEN_VOLUME);
  const [isTabMuted, setIsTabMuted] = useState(false);
  const isSilent = isMuted || !canListen;
  const needsTabMute = isPlaying && isSilent;

  // 음소거한 채 새로고침했으면 탭이 꺼진 채로 남아 있다
  useEffect(() => {
    requestTabMute(false);
  }, []);

  useEffect(() => {
    if (!needsTabMute) return;
    let isActive = true;
    let isHeld = false;
    const hold = async () => {
      const ok = await requestTabMute(true);
      if (!isActive) return;
      isHeld = ok;
      setIsTabMuted(ok);
    };
    hold();

    // 크롬 탭 메뉴에서 음소거를 풀면 소리를 듣겠다는 뜻이다
    const check = setInterval(async () => {
      if (!isHeld || (await readTabMuted()) !== false || !isHeld || !isActive) return;
      setIsTabMuted(false);
      setIsMuted(false);
    }, CHECK_MS);

    // 다른 사이트로 옮겨도 탭의 음소거는 남으므로 떠나기 전에 푼다
    const release = () => {
      isHeld = false;
      requestTabMute(false);
    };
    // 뒤로 가기로 돌아오면 페이지가 멈춘 상태 그대로 되살아난다. 다시 끄기 전에 소리가 새지 않게 음량부터 낮춰 둔다
    const leave = () => {
      release();
      flushSync(() => setIsTabMuted(false));
    };
    window.addEventListener('pagehide', leave);
    window.addEventListener('pageshow', hold);
    return () => {
      isActive = false;
      clearInterval(check);
      window.removeEventListener('pagehide', leave);
      window.removeEventListener('pageshow', hold);
      setIsTabMuted(false);
      release();
    };
  }, [needsTabMute]);

  const changeMuted = (muted: boolean) => {
    // 사용자가 전에 직접 꺼 둔 탭이어도 소리를 켜면 들려야 한다
    if (!muted) requestTabMute(false, true);
    setIsMuted(muted);
  };

  const changeVolume = (next: number) => {
    if (next > 0) setVolume(next);
    if (isMuted !== (next === 0)) changeMuted(next === 0);
  };

  // 탭이 꺼진 것을 확인하기 전에는 큰 소리가 새지 않게 아주 작은 음량으로 둔다
  const videoVolume = !isSilent ? volume : needsTabMute && isTabMuted ? LISTEN_VOLUME : QUIET_VOLUME;

  return { isMuted, volume, videoVolume, changeMuted, changeVolume };
}
