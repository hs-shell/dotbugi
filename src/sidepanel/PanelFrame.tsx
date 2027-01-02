import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

/** 대시보드를 띄우기 전 화면의 바탕. 글자 모양은 NewDashboard 와 같다 */
export default function PanelFrame({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation();
  return (
    <div
      className={`dotbugi-new flex h-full w-full flex-col bg-white text-[14px] leading-[1.4] text-[#26211c] [color-scheme:light] ${i18n.language === 'ko' ? '[word-break:keep-all]' : ''}`}
    >
      {children}
    </div>
  );
}
