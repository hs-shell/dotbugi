import { useTranslation } from 'react-i18next';

import type { VodDownloadState } from '@/hooks/useVodDownload';
import { isAttended } from '@/lib/attendance';
import type { TaskTone } from '@/lib/dueStatus';
import { watchPercent } from '@/lib/watchProgress';
import type { Vod } from '@/types';

import LmsLink from './LmsLink';
import { TONE_BOX, watchFill } from './statusStyle';
import TaskMenu from './TaskMenu';

interface VideoRowProps {
  vod: Vod;
  /** 묶음의 상태. 안 본 영상의 색이 따른다 */
  groupTone: TaskTone;
  download: VodDownloadState;
  onHide: (urls: string[]) => void;
}

export default function VideoRow({ vod, groupTone, download, onHide }: VideoRowProps) {
  const { t } = useTranslation('dashboard');
  const attended = isAttended(vod.isAttendance);
  const tone: TaskTone = attended ? 'done' : groupTone === 'soon' ? 'soon' : 'left';
  const percent = attended ? null : watchPercent(vod);
  const label =
    percent === null
      ? t(attended ? 'row.attended' : 'row.unwatched')
      : t('common:courseStatus.tag.watching', { percent });
  const downloading = download.activeUrl === vod.url;
  const menuItem = downloading
    ? { label: t('common:vodDownload.cancel'), onSelect: download.cancel }
    : { label: t('common:vodDownload.menu.download'), onSelect: () => download.start(vod) };

  return (
    <TaskMenu onHide={() => onHide([vod.url])} download={menuItem}>
      <div className="ml-[70px] mr-[16px] flex items-center gap-[8px] border-t border-[#d8d2ca]">
        <LmsLink
          url={vod.url.replace('view', 'viewer')}
          target="VodContentWindow"
          className="flex min-h-[44px] min-w-0 flex-1 cursor-pointer items-center justify-between gap-[8px] text-[13px] hover:underline"
        >
          <span className="min-w-0 [overflow-wrap:anywhere]">{vod.title}</span>
          <span className="flex shrink-0 items-center gap-[8px] text-[12px] text-[#625a52]">
            <span>{vod.length}</span>
            <span
              style={percent === null ? undefined : { background: watchFill(tone, percent) }}
              className={`flex h-[21px] min-w-[50px] items-center justify-center border px-[5px] pt-[1px] font-medium leading-none ${TONE_BOX[tone]}`}
            >
              {label}
            </span>
          </span>
        </LmsLink>
      </div>
    </TaskMenu>
  );
}
