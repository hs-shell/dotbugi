import { useEffect, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';

import { useDashboardPlace } from '@/hooks/useDashboardPlace';
import { useDesignSetting } from '@/hooks/useDesignSetting';
import { useStoredBadge } from '@/hooks/useStoredBadge';
import { useStoredLanguage } from '@/hooks/useStoredLanguage';
import { CLOSE_SIDE_PANEL, OPEN_SIDE_PANEL } from '@/lib/sidePanel/messages';

const BADGE_COLORS = {
  soon: 'bg-[#7b2f31] text-white',
  left: 'bg-[#26211c] text-white',
};

/** 사이드 패널을 쓰는 사용자의 LMS 화면 오른쪽 가장자리 손잡이 */
export default function SideHandle() {
  const design = useDesignSetting();
  const { place, open } = useDashboardPlace(design);
  return place === 'side' ? <Handle open={open} /> : null;
}

function Handle({ open }: { open: boolean }) {
  useStoredLanguage();
  const { t, i18n } = useTranslation('dashboard');
  const badge = useStoredBadge();
  const [fullscreen, setFullscreen] = useState(() => !!document.fullscreenElement);

  useEffect(() => {
    const update = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);

  // 전체 화면 영상을 가리지 않는다
  if (fullscreen) return null;

  const count = badge && badge.tone !== 'done' ? badge : null;
  const label = open
    ? t('trigger.close')
    : count
      ? t('trigger.openWithCount', { count: count.count })
      : t('trigger.open');

  return (
    <button
      type="button"
      aria-label={label}
      aria-expanded={open}
      onClick={() => {
        // 확장이 업데이트되면 남은 content script 의 호출은 던진다. 새로 고치면 복구되므로 무시한다
        chrome.runtime.sendMessage({ action: open ? CLOSE_SIDE_PANEL : OPEN_SIDE_PANEL })?.catch(() => {});
      }}
      style={{ '--plaid-line': '3.6px', '--plaid-step': '18px' } as CSSProperties}
      className="dotbugi-plaid-button fixed right-0 top-1/2 z-[99999] flex h-[96px] w-[36px] -translate-y-1/2 cursor-pointer items-center justify-center border-0 p-0 shadow-[-2px_2px_10px_rgba(38,33,28,0.28)] outline-offset-2 focus-visible:outline-2 focus-visible:outline-[#7b2f31]"
    >
      <span
        // 한글·가나·한자는 세워 쓰고 라틴 문자는 눕힌다
        style={{ textOrientation: i18n.language === 'en' ? 'sideways' : 'upright' }}
        className="box-border flex w-[24px] items-center justify-center whitespace-nowrap bg-[#26211c] py-[8px] text-[14px] font-bold leading-none tracking-[1px] text-white [writing-mode:vertical-rl]"
      >
        {t(open ? 'handle.close' : 'handle.open')}
      </span>
      {!open && count && (
        <span
          className={`absolute left-[-10px] top-[-11px] box-border flex h-[24px] items-center whitespace-nowrap border-2 border-solid border-white px-[7px] pt-px text-[12px] font-bold leading-none tabular-nums ${BADGE_COLORS[count.tone as keyof typeof BADGE_COLORS]}`}
        >
          {t('trigger.count', { count: count.count })}
        </span>
      )}
    </button>
  );
}
