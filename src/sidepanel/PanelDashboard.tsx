import { useEffect } from 'react';

import { useDashboard } from '@/hooks/useDashboard';
import NewDashboard from '@/popover/dashboard/new/NewDashboard';
import { useViewState } from '@/popover/dashboard/new/useViewState';
import { withUndated } from '@/popover/dashboard/new/withUndated';

interface PanelDashboardProps {
  coursesDocument: Document;
  onError: () => void;
}

export default function PanelDashboard({ coursesDocument, onError }: PanelDashboardProps) {
  const data = useDashboard({ coursesDocument, pageBanner: false });
  const view = useViewState(data.skippedViews);

  useEffect(() => {
    if (data.isError) onError();
  }, [data.isError, onError]);

  return <NewDashboard data={withUndated(data)} view={view} inSidePanel />;
}
