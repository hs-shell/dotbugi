import { forwardRef, type CSSProperties, type ComponentPropsWithoutRef } from 'react';
import { useTranslation } from 'react-i18next';

interface NewPlayerTriggerProps extends ComponentPropsWithoutRef<'button'> {
  isPlaying: boolean;
  count: number;
  index: number;
  percent: number;
  /** 왼쪽 메뉴를 접은 상태 */
  isCompact: boolean;
}

/** 새 디자인의 왼쪽 메뉴 버튼. 재생 중에는 옆의 순서(3/7)와 맞게 목록 전체의 진행만큼 와인색으로 채운다 */
const NewPlayerTrigger = forwardRef<HTMLButtonElement, NewPlayerTriggerProps>(function NewPlayerTrigger(
  { isPlaying, count, index, percent, isCompact, ...props },
  ref
) {
  const { t } = useTranslation('player');
  const isEmpty = !isPlaying && count === 0;
  const value = isPlaying ? `${index + 1}/${count}` : t('button.count', { count });
  const label = isPlaying ? t('button.playing') : t('button.name');
  const listPercent = (index * 100 + percent) / count;
  const fill = isPlaying
    ? ({
        '--plaid-fill': `linear-gradient(to right, rgba(123,47,49,0.86) ${listPercent}%, rgba(38,33,28,0.80) ${listPercent}%)`,
      } as CSSProperties)
    : undefined;

  const layout = isCompact ? 'justify-center text-center text-[12px] leading-[1.3]' : 'justify-between px-[12px]';
  const face = isEmpty ? 'bg-transparent text-[13px] font-normal text-[#b9bdc3]' : 'dotbugi-plaid-row font-bold';
  // 들을 강의가 없으면 꼬리표 없이 흐리게 둔다
  const tag = isEmpty ? '' : 'bg-[#26211c] px-[6px]';

  return (
    <button
      ref={ref}
      type="button"
      {...props}
      style={fill}
      className={`flex h-[48px] w-full cursor-pointer items-center whitespace-nowrap border-0 text-[14px] leading-[1.4] text-white tabular-nums outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-white ${layout} ${face}`}
    >
      {isCompact ? (
        <span className={isEmpty ? '' : `${tag} py-[3px]`}>
          <span className="block">{t(isPlaying ? 'button.shortPlaying' : 'button.shortIdle')}</span>
          <span className="block">{value}</span>
        </span>
      ) : (
        <>
          <span className={isEmpty ? 'px-[6px]' : `${tag} py-[2px]`}>{label}</span>
          <span className={isEmpty ? 'px-[7px]' : 'bg-white px-[7px] py-[2px] text-[13px] text-[#26211c]'}>
            {value}
          </span>
        </>
      )}
    </button>
  );
});

export default NewPlayerTrigger;
