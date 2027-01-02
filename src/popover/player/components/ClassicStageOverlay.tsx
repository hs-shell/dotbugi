import { useTranslation } from 'react-i18next';

import { formatClock } from '@/lib/playTime';

interface ClassicStageOverlayProps {
  isPlaying: boolean;
  time: { current: number; duration: number };
}

export default function ClassicStageOverlay({ isPlaying, time }: ClassicStageOverlayProps) {
  const { t } = useTranslation('player');
  return isPlaying ? (
    time.duration > 0 ? (
      <div className="absolute bottom-3 right-3 flex items-center gap-1.5 px-3 py-1.5 bg-black/70 backdrop-blur-xs rounded-lg pointer-events-none text-xl font-medium z-10">
        <span className="text-white">{formatClock(time.current)}</span>
        <span className="text-zinc-400">/</span>
        <span className="text-zinc-400">{formatClock(time.duration)}</span>
      </div>
    ) : (
      <div className="absolute inset-0 flex items-center justify-center text-white text-2xl font-medium pointer-events-none">
        {t('noVideoInfo')}
      </div>
    )
  ) : (
    <div className="absolute inset-0 flex items-center justify-center text-white text-2xl font-medium pointer-events-none">
      {t('startPrompt')}
    </div>
  );
}
