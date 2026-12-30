import { X } from 'lucide-react';
import { forwardRef, useState, type ComponentPropsWithoutRef } from 'react';
import { useTranslation } from 'react-i18next';

import mascot from '@/assets/mascot.webp';
import type { DashboardData } from '@/hooks/useDashboard';

import { triggerBadge } from './triggerBadge';

interface NewTriggerProps extends ComponentPropsWithoutRef<'button'> {
  data: DashboardData;
  isOpen: boolean;
}

const BADGE_COLORS = {
  soon: 'bg-[#7b2f31] text-white',
  left: 'bg-[#26211c] text-white',
  done: 'bg-[#dcebe0] text-[#1f5c36]',
};

/** 새 디자인의 돋부기 버튼. 열려 있는 동안에는 체크 테두리의 X 로 바뀐다 */
const NewTrigger = forwardRef<HTMLButtonElement, NewTriggerProps>(function NewTrigger({ data, isOpen, ...props }, ref) {
  const { t } = useTranslation('dashboard');
  const badge = triggerBadge(data, new Date());
  // 처음 그릴 때는 전환 효과를 돌리지 않는다
  const [hasOpened, setHasOpened] = useState(false);
  if (isOpen && !hasOpened) setHasOpened(true);

  const label = isOpen
    ? t('trigger.close')
    : badge && badge.tone !== 'done'
      ? t('trigger.openWithCount', { count: data.taskCount })
      : t('trigger.open');
  const faceMotion = isOpen ? 'dotbugi-face-out' : hasOpened ? 'dotbugi-face-in' : '';
  const shutMotion = isOpen ? 'dotbugi-shut-in' : hasOpened ? 'dotbugi-shut-out' : '';

  return (
    <button
      ref={ref}
      type="button"
      {...props}
      aria-label={label}
      className="relative block h-[64px] w-[64px] cursor-pointer rounded-[12px] border-0 bg-transparent p-0 shadow-[0_4px_14px_rgba(38,33,28,0.32)] outline-offset-2 focus-visible:outline-2 focus-visible:outline-[#7b2f31]"
    >
      <span className="dotbugi-plaid-button absolute inset-0 rounded-[12px]" />
      <span className={`absolute inset-0 ${faceMotion}`}>
        <span className="absolute inset-0 overflow-hidden rounded-[12px]">
          <img
            src={mascot}
            alt=""
            draggable={false}
            className="absolute left-[-4px] top-[2px] h-[72px] w-[72px] max-w-none"
          />
        </span>
        {badge && (
          <span
            data-badge={badge.tone}
            className={`absolute right-[-9px] top-[-9px] flex h-[24px] items-center whitespace-nowrap border-2 border-solid border-white px-[7px] pt-px text-[12px] font-bold leading-none tabular-nums ${BADGE_COLORS[badge.tone]}`}
          >
            {badge.tone === 'done' ? t('trigger.done') : t('trigger.count', { count: data.taskCount })}
          </span>
        )}
      </span>
      <span
        // Tailwind 유틸리티는 !important 라 keyframes 를 이긴다. 애니메이션이 바꾸는 값은 인라인으로 둔다
        style={{ opacity: 0 }}
        className={`absolute inset-[7px] flex items-center justify-center rounded-[6px] bg-[#26211c] text-white ${shutMotion}`}
      >
        <X aria-hidden size={26} strokeWidth={2.2} />
      </span>
    </button>
  );
});

export default NewTrigger;
