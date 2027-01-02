import Header from '@/popover/dashboard/new/Header';
import KindTabs from '@/popover/dashboard/new/KindTabs';
import LoadStatus from '@/popover/dashboard/new/LoadStatus';

const noop = () => {};

/** LMS 메인 페이지를 읽는 동안의 화면. 데이터가 필요 없는 헤더와 탭은 대시보드와 같은 자리에 미리 보인다 */
export default function PanelLoading() {
  return (
    <>
      {/* 아직 동작하지 않으므로 누르거나 포커스할 수 없게 한다 (React 18 에는 inert 속성 타입이 없다) */}
      <div {...{ inert: '' }} className="shrink-0">
        <Header
          screen="list"
          onScreenChange={noop}
          onToggleSearch={noop}
          filterOpen={false}
          filterActive={false}
          onToggleFilter={noop}
          stale={false}
          refreshing={false}
          onRefresh={noop}
          isCalendarConnected={false}
          onLogin={noop}
          onSync={noop}
          onOpenSettings={noop}
        />
        <KindTabs active="all" counts={null} onSelect={noop} />
      </div>
      <LoadStatus isPending />
    </>
  );
}
