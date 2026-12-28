import { useTranslation } from 'react-i18next';

import type { VodDownloadState } from '@/hooks/useVodDownload';
import type { Task } from '@/lib/dashboardTasks';
import { isExpired, taskTone } from '@/lib/dueStatus';

import HideMenu from './HideMenu';
import LmsLink from './LmsLink';
import { TONE_BOX, TONE_TEXT } from './statusStyle';
import { noteLabel, timeLabel } from './taskText';
import VideoRow from './VideoRow';

export interface TaskRowActions {
  download: VodDownloadState;
  onHide: (urls: string[]) => void;
  openId: string | null;
  onToggle: (id: string) => void;
  isNew: (task: Task) => boolean;
}

interface TaskRowProps extends TaskRowActions {
  task: Task;
  now: Date;
  /** 주간 보기는 종류를 글자로 쓰고 남은 시간을 항상 보인다 */
  week?: boolean;
}

const ROW =
  'grid min-h-[56px] w-full cursor-pointer grid-cols-[44px_minmax(0,1fr)_auto] items-start gap-[10px] px-[16px] py-[8px] text-left';

/** 모든 언어에서 같은 글자다 */
const NEW_TAG = (
  <span className="flex h-[16px] shrink-0 items-center bg-[#26211c] px-[4px] pt-[1px] text-[10px] font-bold leading-none text-white">
    NEW
  </span>
);

export default function TaskRow(props: TaskRowProps) {
  const { task, now, week = false, download, onHide, openId, onToggle, isNew } = props;
  const { t } = useTranslation('dashboard');
  const tone = taskTone(task, now);
  const open = openId === task.id;
  const showNote = week || tone !== 'left' || isExpired(task, now);
  const kind = t(`kind.${task.kind}`);
  const newTag = isNew(task) && NEW_TAG;

  const content = (
    <>
      <span className="pt-[1px] text-[14px]">{timeLabel(task, now, t)}</span>
      <span className="flex min-w-0 flex-col gap-[1px]">
        <span className="text-[15px] font-semibold leading-[1.35] [overflow-wrap:anywhere]">{task.title}</span>
        {week ? (
          <span className={`text-[12px] text-[#625a52] ${newTag ? 'flex items-center gap-[5px]' : ''}`}>
            {newTag}
            <span className="min-w-0">
              {task.courseTitle} · {kind}
            </span>
          </span>
        ) : (
          <span className="mt-[2px] flex items-center gap-[5px] text-[12px] text-[#625a52]">
            {newTag}
            <span
              className={`flex h-[16px] shrink-0 items-center border px-[3px] pt-[1px] text-[10px] font-medium leading-none ${TONE_BOX[tone]}`}
            >
              {kind}
            </span>
            <span className="relative top-[0.75px] min-w-0">{task.courseTitle}</span>
          </span>
        )}
      </span>
      <span className={`pt-[3px] text-[12px] font-semibold ${TONE_TEXT[tone]}`}>
        {showNote ? noteLabel(task, now, t) : ''}
      </span>
    </>
  );

  if (task.kind !== 'vod') {
    return (
      <HideMenu onHide={() => onHide(task.urls)}>
        <LmsLink url={task.urls[0]} className={ROW}>
          {content}
        </LmsLink>
      </HideMenu>
    );
  }

  return (
    <div>
      <HideMenu onHide={() => onHide(task.urls)}>
        <button type="button" aria-expanded={open} className={ROW} onClick={() => onToggle(task.id)}>
          {content}
        </button>
      </HideMenu>
      {open &&
        task.videos.map((vod) => (
          <VideoRow key={vod.url} vod={vod} groupTone={tone} download={download} onHide={onHide} />
        ))}
    </div>
  );
}
