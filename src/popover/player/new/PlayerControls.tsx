import { Maximize, Minimize } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { formatClock, formatTimeOfDay } from '@/lib/playTime';
import type { Vod } from '@/types';

interface PlayerControlsProps {
  vod: Vod | undefined;
  now: number;
  position: number;
  length: number;
  currentLeft: number;
  isPlaying: boolean;
  isDone: boolean;
  onToggle: () => void;
  isQuiet: boolean;
  onQuietChange: (quiet: boolean) => void;
  isFull: boolean;
  isFullRefused: boolean;
  onToggleFull: () => void;
}

const SOUNDS = [
  { quiet: true, label: 'mute' },
  { quiet: false, label: 'listen' },
];

/** 영상 아래: 진행 막대, 지금 강의, 시작·소리·전체화면 */
export default function PlayerControls(props: PlayerControlsProps) {
  const { vod, position, length, currentLeft, isPlaying, isFull } = props;
  const { t } = useTranslation('player');
  const isFinished = props.isDone && !isPlaying;
  const progress = isFinished ? 100 : length > 0 ? Math.min(100, (position / length) * 100) : 0;
  const clock = length > 0 ? `${isPlaying ? `${formatClock(position)} / ` : ''}${formatClock(length)}` : '';
  const end =
    !isFinished && currentLeft > 0 ? t('endAt', { time: formatTimeOfDay(props.now + currentLeft * 1000) }) : '';
  const fullLabel = t(isFull ? 'exitFullscreen' : 'enterFullscreen');
  const FullIcon = isFull ? Minimize : Maximize;
  const action = isPlaying
    ? { label: t('stopWatching'), color: 'bg-[#26211c]' }
    : isFinished
      ? { label: t('doneWatching'), color: 'bg-[#1f5c36]' }
      : { label: t('startWatching'), color: 'bg-[#7b2f31]' };

  return (
    <>
      <div
        role="progressbar"
        aria-label={t('progress')}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
        className="h-[4px] shrink-0 bg-[#d8d2ca]"
      >
        <div className="h-[4px] bg-[#7b2f31]" style={{ width: `${progress}%` }} />
      </div>
      <div className="shrink-0 px-[16px] pb-[10px] pt-[12px]">
        <h1 className="m-0 truncate text-[18px] font-bold leading-[1.3]" title={vod?.title}>
          {vod?.title}
        </h1>
        <p className="mt-px text-[13px] text-[#625a52]">
          {[vod?.courseTitle, clock].filter(Boolean).join(' · ')}
          {end && (
            <>
              {' · '}
              <span className="font-bold text-[#26211c]">{end}</span>
            </>
          )}
        </p>
        <div className="mt-[8px] flex flex-wrap items-center gap-x-[14px] gap-y-[8px]">
          <button
            type="button"
            onClick={props.onToggle}
            className={`h-[40px] shrink-0 cursor-pointer whitespace-nowrap rounded-[3px] px-[20px] text-[15px] font-bold text-white ${action.color}`}
          >
            {action.label}
          </button>
          <div role="group" aria-label={t('sound')} className="flex shrink-0 border border-[#26211c]">
            {SOUNDS.map((sound) => (
              <button
                key={sound.label}
                type="button"
                aria-pressed={props.isQuiet === sound.quiet}
                onClick={() => props.onQuietChange(sound.quiet)}
                className={`h-[38px] cursor-pointer whitespace-nowrap px-[12px] text-[13px] font-bold ${props.isQuiet === sound.quiet ? 'bg-[#26211c] text-white' : 'bg-white text-[#26211c]'}`}
              >
                {t(sound.label)}
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-label={fullLabel}
            title={fullLabel}
            onClick={props.onToggleFull}
            className="ml-auto flex h-[40px] min-w-[40px] cursor-pointer items-center justify-center"
          >
            <FullIcon aria-hidden size={19} strokeWidth={1.8} />
          </button>
        </div>
        {props.isFullRefused && (
          <p role="alert" className="mt-[6px] text-[12px] text-[#7b2f31]">
            {t('fullscreenRefused')}
          </p>
        )}
      </div>
    </>
  );
}
