import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import type { Task } from '@/lib/dashboardTasks';

import DoneToggle from './DoneToggle';
import TaskRow, { type TaskRowActions } from './TaskRow';

interface DoneSheetProps {
  tasks: Task[];
  now: Date;
  row: TaskRowActions;
  onClose: () => void;
}

export default function DoneSheet({ tasks, now, row, onClose }: DoneSheetProps) {
  const { t } = useTranslation('dashboard');
  const sheetRef = useRef<HTMLElement>(null);
  // 여는 막대가 사라지면 포커스가 문서로 빠져 Escape 를 받지 못한다
  useEffect(() => sheetRef.current?.focus(), []);
  return (
    <>
      {/* 시트 바깥을 누르면 닫는다. 대시보드 안의 덮개라 shadow root 에서도 별도 문서 리스너가 필요 없다 */}
      <button
        type="button"
        aria-label={t('done.close')}
        onClick={onClose}
        className="absolute inset-0 z-[1] cursor-default bg-[rgba(38,33,28,0.45)]"
      />
      <section
        ref={sheetRef}
        tabIndex={-1}
        aria-label={t('done.title')}
        onKeyDown={(e) => e.key === 'Escape' && onClose()}
        className="absolute inset-x-0 bottom-0 z-[2] flex max-h-[70%] flex-col overflow-hidden rounded-t-[14px] bg-white outline-none"
      >
        <DoneToggle count={tasks.length} open onClick={onClose} />
        <div className="min-h-0 flex-1 overflow-y-auto pb-[14px] pt-[6px]">
          {tasks.map((task) => (
            <TaskRow key={task.id} task={task} now={now} {...row} />
          ))}
        </div>
      </section>
    </>
  );
}
