import { useTranslation } from 'react-i18next';

import type { VodDownloadState } from '@/hooks/useVodDownload';
import { isAttended } from '@/lib/attendance';
import type { TaskTone } from '@/lib/dueStatus';
import type { Vod } from '@/types';

import VodDownloadButton from '../components/VodDownloadButton';
import HideMenu from './HideMenu';
import LmsLink from './LmsLink';
import { TONE_BOX } from './statusStyle';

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

  return (
    <HideMenu onHide={() => onHide([vod.url])}>
      <div className="ml-[70px] mr-[10px] flex items-center gap-[4px] border-t border-[#d8d2ca]">
        <LmsLink
          url={vod.url.replace('view', 'viewer')}
          target="VodContentWindow"
          className="flex min-h-[44px] min-w-0 flex-1 cursor-pointer items-center justify-between gap-[8px] text-[13px] hover:underline"
        >
          <span className="min-w-0 [overflow-wrap:anywhere]">{vod.title}</span>
          <span className="flex shrink-0 items-center gap-[8px] text-[12px] text-[#625a52]">
            <span>{vod.length}</span>
            <span
              className={`flex h-[21px] min-w-[50px] items-center justify-center border px-[5px] pt-[1px] font-medium leading-none ${TONE_BOX[tone]}`}
            >
              {t(attended ? 'row.attended' : 'row.unwatched')}
            </span>
          </span>
        </LmsLink>
        <VodDownloadButton vod={vod} download={download} />
      </div>
    </HideMenu>
  );
}
