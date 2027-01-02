import { useTranslation } from 'react-i18next';

interface StageMessageProps {
  isPlaying: boolean;
  isDone: boolean;
  hasVideo: boolean;
}

/** 영상이 뜨기 전의 안내 */
export default function StageMessage({ isPlaying, isDone, hasVideo }: StageMessageProps) {
  const { t } = useTranslation('player');
  if (hasVideo) return null;
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-[16px] text-center text-[15px] text-white">
      {t(isPlaying ? 'noVideoInfo' : isDone ? 'doneWatching' : 'startHint')}
    </div>
  );
}
