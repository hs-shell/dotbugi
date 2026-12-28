import { useEffect } from 'react';

import { useDashboard } from '@/hooks/useDashboard';
import NewDashboard from '@/popover/dashboard/new/NewDashboard';
import Notices from '@/popover/dashboard/new/Notices';
import { useViewState } from '@/popover/dashboard/new/useViewState';
import { withUndated } from '@/popover/dashboard/new/withUndated';

interface PanelDashboardProps {
  coursesDocument: Document;
  onError: () => void;
}

export default function PanelDashboard({ coursesDocument, onError }: PanelDashboardProps) {
  const data = useDashboard({ coursesDocument, pageBanner: false });
  const view = useViewState();

  useEffect(() => {
    if (data.isError) onError();
  }, [data.isError, onError]);

  return (
    <>
      <NewDashboard data={withUndated(data)} view={view} downloadInside />
      {/* 팝오버에서는 창 위에 뜨던 알림. 패널은 바깥이 없어 되돌리기 알림 위에 겹쳐 띄운다 */}
      {data.notifications.length > 0 && (
        <div className="fixed bottom-[108px] right-[12px] z-10">
          <Notices notifications={data.notifications} onDismiss={data.dismissNotification} />
        </div>
      )}
    </>
  );
}
