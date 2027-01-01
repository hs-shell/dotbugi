import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { DashboardData } from '@/hooks/useDashboard';
import { lastRefreshText } from '@/lib/autoRefreshBanner';
import { hideOffToday, loadOffHidden } from '@/lib/autoRefreshSetting';

/** LMS 메인 화면에서 자동 새로고침이 꺼져 있다는 알림. 다른 알림과 같은 자리에 뜨고, 닫으면 오늘은 다시 뜨지 않는다 */
export default function AutoRefreshOff({ data }: { data: DashboardData }) {
  const { t } = useTranslation('common');
  // 저장값을 읽기 전에는 그리지 않는다
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    loadOffHidden().then(setHidden);
  }, []);

  // 새로고침 진행과 결과는 다른 알림이 보여 준다
  if (hidden || data.autoRefreshMode !== 'off' || data.isPending || data.notifications.length > 0) return null;

  const close = () => {
    hideOffToday();
    setHidden(true);
  };
  return (
    <div
      role="status"
      className="inline-flex h-[40px] items-center overflow-hidden whitespace-nowrap border border-solid border-[#26211c] bg-[#26211c] text-[13px] font-medium leading-none text-white tabular-nums"
    >
      <span className="flex items-center self-stretch bg-[#efe9e0] px-[11px] font-bold text-[#26211c]">
        {t('autoRefresh.banner.off')}
      </span>
      <span className="px-[14px]">{lastRefreshText(data.refreshTime)}</span>
      <button
        type="button"
        onClick={data.handleRefresh}
        className="h-[38px] cursor-pointer border-0 bg-transparent -ml-[8px] pl-[8px] pr-[14px] font-bold text-white underline underline-offset-[3px] outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-white"
      >
        {t('autoRefresh.banner.refresh')}
      </button>
      <button
        type="button"
        aria-label={t('close')}
        onClick={close}
        className="flex w-[36px] self-stretch cursor-pointer items-center justify-center border-0 border-l border-solid border-[#625a52] bg-transparent p-0 text-white outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-white"
      >
        <X aria-hidden size={16} strokeWidth={2} />
      </button>
    </div>
  );
}
