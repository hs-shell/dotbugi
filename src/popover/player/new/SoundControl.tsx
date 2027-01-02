import { Volume1, Volume2, VolumeX } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface SoundControlProps {
  isMuted: boolean;
  /** 0 ~ 1. 음소거 중에는 다시 켰을 때의 음량 */
  volume: number;
  onMutedChange: (muted: boolean) => void;
  onVolumeChange: (volume: number) => void;
}

/** 음소거 버튼과 볼륨바. 볼륨바를 움직이면 음소거가 풀리고, 끝까지 내리면 음소거된다 */
export default function SoundControl({ isMuted, volume, onMutedChange, onVolumeChange }: SoundControlProps) {
  const { t } = useTranslation('player');
  const label = t(isMuted ? 'unmute' : 'mute');
  const Icon = isMuted ? VolumeX : volume < 0.5 ? Volume1 : Volume2;
  const percent = isMuted ? 0 : Math.round(volume * 100);

  return (
    <div className="flex shrink-0 items-center gap-[4px]">
      <button
        type="button"
        aria-label={label}
        title={label}
        onClick={() => onMutedChange(!isMuted)}
        className="flex h-[40px] w-[40px] cursor-pointer items-center justify-center"
      >
        <Icon aria-hidden size={20} strokeWidth={1.8} />
      </button>
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        value={percent}
        aria-label={t('volume')}
        aria-valuetext={`${percent}%`}
        onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
        className="m-0 h-[24px] w-[96px] cursor-pointer accent-[#7b2f31]"
      />
    </div>
  );
}
