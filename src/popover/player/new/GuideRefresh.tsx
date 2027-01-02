import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { refreshOnMainPage, usePageRefresh, type PageRefresh } from '@/lib/pageRefresh';

/** 새로고침을 누르기 전의 시각. 누르지 않았으면 undefined */
type AskedAt = number | null | undefined;

function messageKey(refresh: PageRefresh | null, askedAt: AskedAt): string {
  if (!refresh) return 'refresh';
  if (!refresh.hasCourses) return 'noCourse';
  if (refresh.isPending) return 'refreshing';
  if (askedAt === undefined) return 'refresh';
  if (refresh.isError) return 'refreshFailed';
  // 강의가 새로 나왔으면 이 창이 목록으로 바뀌므로, 남아 있다면 없는 것이다
  return refresh.refreshTime !== askedAt ? 'refreshed' : 'refresh';
}

/** 안내 끝의 새로고침. 대시보드를 열지 않고 여기서 바로 한다 */
export default function GuideRefresh() {
  const { t } = useTranslation(['player', 'dashboard']);
  const refresh = usePageRefresh();
  const [askedAt, setAskedAt] = useState<AskedAt>(undefined);

  const handleClick = () => {
    if (!refresh) return refreshOnMainPage();
    setAskedAt(refresh.refreshTime);
    refresh.run();
  };

  return (
    <div className="mt-[16px] flex items-center justify-between gap-[14px] border-0 border-t border-solid border-[#d8d2ca] pt-[14px] text-left">
      <p role="status" className="min-w-0 text-[13px]">
        {t(`empty.${messageKey(refresh, askedAt)}`)}
      </p>
      <button
        type="button"
        disabled={refresh !== null && (refresh.isPending || !refresh.hasCourses)}
        onClick={handleClick}
        className="h-[38px] shrink-0 cursor-pointer border-0 bg-[#7b2f31] px-[16px] text-[13px] font-bold text-white disabled:cursor-default disabled:bg-[#e6e0d8] disabled:text-[#625a52]"
      >
        {t('dashboard:header.refresh')}
      </button>
    </div>
  );
}
