import type { ReactNode } from 'react';

import { PopoverContent } from '@/components/ui/popover';
import type { DashboardData } from '@/hooks/useDashboard';

import NewDashboard from './NewDashboard';
import { useViewState } from './useViewState';

/** 새 대시보드를 LMS 화면 위 팝오버에 담는다 */
export default function NewPopover({ data, bubbles }: { data: DashboardData; bubbles: ReactNode }) {
  const view = useViewState(data.skippedViews);
  return (
    <PopoverContent
      // 낮은 창에서는 줄여서 위에 알림 두 줄이 잘리지 않을 자리를 남긴다
      className="h-[min(550px,calc(100vh-196px))] w-[350px] rounded-3xl border-none bg-white p-0 shadow-2xl shadow-zinc-600 [transform:translateX(-8px)] motion-reduce:animate-none"
      side="top"
      sideOffset={8}
      // 열 때 첫 버튼에 포커스가 가면 마우스로 열어도 테두리가 보여, 팝오버 자체에 둔다
      onOpenAutoFocus={(e) => {
        e.preventDefault();
        (e.currentTarget as HTMLElement).focus();
      }}
    >
      {bubbles}
      <NewDashboard data={data} view={view} />
    </PopoverContent>
  );
}
