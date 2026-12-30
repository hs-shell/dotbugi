import { useTranslation } from 'react-i18next';

import mascot from '@/assets/mascot.webp';

const GITHUB_LINK = 'https://github.com/hs-shell/dotboogi';

// 탐정의 체크무늬 천
const PLAID = {
  backgroundColor: '#8a7558',
  backgroundImage: [
    'repeating-linear-gradient(0deg, rgba(38,33,28,0.55) 0 8px, transparent 8px 40px)',
    'repeating-linear-gradient(90deg, rgba(38,33,28,0.55) 0 8px, transparent 8px 40px)',
    'repeating-linear-gradient(0deg, rgba(255,255,255,0.22) 0 1px, transparent 1px 40px)',
    'repeating-linear-gradient(90deg, rgba(255,255,255,0.22) 0 1px, transparent 1px 40px)',
  ].join(', '),
};

export default function StarBanner() {
  const { t } = useTranslation('dashboard');
  return (
    <a
      href={GITHUB_LINK}
      target="_blank"
      rel="noopener"
      style={PLAID}
      className="dotbugi-star flex h-[98px] shrink-0 items-center justify-between gap-[8px] overflow-hidden pl-[16px] pr-[6px]"
    >
      <span className="flex flex-col gap-[5px] bg-white px-[14px] py-[9px]">
        <span className="whitespace-pre-line text-[16px] font-bold leading-[1.3]">{t('settings.starTitle')}</span>
        <span className="flex items-center gap-[5px] text-[13px] font-bold text-[#7b2f31]">
          <svg
            aria-hidden="true"
            width="14"
            height="14"
            viewBox="3.2 3.1 17.6 17.6"
            className="dotbugi-star-icon relative top-[-0.4px] shrink-0 overflow-visible"
            fill="#f2b632"
            stroke="#26211c"
            strokeWidth="1.6"
            strokeLinejoin="round"
          >
            <path d="M12 4l2.5 5.1 5.5.8-4 3.9 1 5.6-5-2.7-5 2.7 1-5.6-4-3.9 5.5-.8z" />
          </svg>
          <span className="dotbugi-star-text relative top-[0.75px]">{t('settings.starAction')}</span>
        </span>
      </span>
      <img src={mascot} alt="" className="mt-[6px] block h-[136px] w-[136px] shrink-0 self-start" />
    </a>
  );
}
