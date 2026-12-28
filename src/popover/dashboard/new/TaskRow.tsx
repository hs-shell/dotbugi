import { useTranslation } from 'react-i18next';

import type { VodDownloadState } from '@/hooks/useVodDownload';
import type { Task } from '@/lib/dashboardTasks';
import { isExpired, taskTone } from '@/lib/dueStatus';

import LmsLink from './LmsLink';
import ProgressTag from './ProgressTag';
import { TONE_BOX, TONE_TEXT } from './statusStyle';
import TaskMenu from './TaskMenu';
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
  'grid min-h-[56px] w-full cursor-pointer grid-cols-[44px_minmax(0,1fr)_auto] content-start items-start gap-x-[10px] px-[16px] py-[8px] text-left';

/** 모든 언어에서 같은 글자다 */
const NEW_TAG = (
  <span className="mr-[5px] flex h-[16px] shrink-0 items-center bg-[#26211c] px-[4px] pt-[1px] text-[10px] font-bold leading-none text-white">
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
  const downloading = task.kind === 'vod' && task.videos.some((vod) => vod.url === download.activeUrl);
  const { batch, percent } = download;

  const content = (
    <>
      <span className="pt-[1px] text-[14px]">{timeLabel(task, now, t)}</span>
      <span className="text-[15px] font-semibold leading-[1.35] [overflow-wrap:anywhere]">{task.title}</span>
      {downloading ? (
        <ProgressTag percent={percent} label={batch ? `${batch.index}/${batch.total} · ${percent}%` : `${percent}%`} />
      ) : (
        <span className={`pt-[3px] text-[12px] font-semibold ${TONE_TEXT[tone]}`}>
          {showNote ? noteLabel(task, now, t) : ''}
        </span>
      )}
      {/* 종류 이름이 긴 언어에서도 과목명이 한 줄에 들어가도록 남은 시간 칸 아래까지 쓴다 */}
      <span
        className={`col-span-2 col-start-2 flex min-w-0 items-center text-[12px] text-[#625a52] ${week ? 'mt-[1px]' : 'mt-[3px]'}`}
      >
        {isNew(task) && NEW_TAG}
        {!week && (
          <span
            className={`mr-[5px] flex h-[16px] shrink-0 items-center border px-[3px] pt-[1px] text-[10px] font-medium leading-none ${TONE_BOX[tone]}`}
          >
            {kind}
          </span>
        )}
        <span title={task.courseTitle} className={`min-w-0 truncate ${week ? '' : 'relative top-[0.75px]'}`}>
          {task.courseTitle}
        </span>
        {week && <span className="shrink-0 whitespace-pre"> · {kind}</span>}
      </span>
    </>
  );

  if (task.kind !== 'vod') {
    return (
      <TaskMenu onHide={() => onHide(task.urls)}>
        <LmsLink url={task.urls[0]} className={ROW}>
          {content}
        </LmsLink>
      </TaskMenu>
    );
  }

  const { videos } = task;
  const menuItem = downloading
    ? { label: t('common:vodDownload.cancel'), onSelect: download.cancel }
    : videos.length > 1
      ? { label: t('common:vodDownload.menu.downloadAll'), onSelect: () => download.startAll(videos) }
      : { label: t('common:vodDownload.menu.download'), onSelect: () => download.start(videos[0]) };

  return (
    <div>
      <TaskMenu onHide={() => onHide(task.urls)} download={menuItem}>
        <button type="button" aria-expanded={open} className={ROW} onClick={() => onToggle(task.id)}>
          {content}
        </button>
      </TaskMenu>
      {open &&
        task.videos.map((vod) => (
          <VideoRow key={vod.url} vod={vod} groupTone={tone} download={download} onHide={onHide} />
        ))}
    </div>
  );
}
