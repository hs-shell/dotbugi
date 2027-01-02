import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { Task } from '@/lib/dashboardTasks';
import type { TaskFilter } from '@/lib/taskFilters';

import { filterGroups, type FilterOption } from './filterOptions';

interface FilterPanelProps {
  tasks: Task[];
  filter: TaskFilter;
  onToggle: (option: FilterOption) => void;
  /** 필터가 아니라 표시 설정이라 칩·필터 버튼·초기화와 무관하다 */
  undated: { tasks: Task[]; show: boolean; toggle: () => void };
}

const GROUP = 'grid grid-cols-[48px_minmax(0,1fr)]';
const GROUP_NAME = 'text-[12px] leading-[34px] text-[#625a52]';

function CheckOption({ label, checked, onClick }: { label: string; checked: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={checked}
      onClick={onClick}
      className={`dotbugi-text-button flex h-[34px] cursor-pointer items-center gap-[5px] text-[13px] ${checked ? 'font-bold' : ''}`}
    >
      <span
        className={`flex h-[14px] w-[14px] shrink-0 items-center justify-center border text-white ${checked ? 'border-[#7b2f31] bg-[#7b2f31]' : 'border-[#857c73]'}`}
      >
        {checked && <Check aria-hidden size={11} strokeWidth={3.4} />}
      </span>
      <span>{label}</span>
    </button>
  );
}

export default function FilterPanel({ tasks, filter, onToggle, undated }: FilterPanelProps) {
  const { t } = useTranslation('dashboard');
  const undatedCount = undated.tasks.filter((task) => !task.done).length;
  // 켜져 있으면 모두 완료해도 끌 수 있게 남긴다
  const offersUndated = undatedCount > 0 || (undated.show && undated.tasks.length > 0);
  return (
    <div className="max-h-[220px] shrink-0 overflow-y-auto border-b border-[#d8d2ca] px-[16px] pb-[10px] pt-[2px]">
      {filterGroups(tasks, t).map((group) => (
        <div key={group.name} role="group" aria-label={group.name} className={GROUP}>
          <span className={GROUP_NAME}>{group.name}</span>
          <div className="flex flex-wrap gap-x-[14px]">
            {group.options.map((option) => (
              <CheckOption
                key={option.value}
                label={option.label}
                checked={(filter[option.key] as string[]).includes(option.value)}
                onClick={() => onToggle(option)}
              />
            ))}
          </div>
        </div>
      ))}
      {offersUndated && (
        <div role="group" aria-label={t('dashboard:undated.group')} className={GROUP}>
          <span className={GROUP_NAME}>{t('dashboard:undated.group')}</span>
          <div className="flex">
            <CheckOption
              label={t('dashboard:undated.count', { count: undatedCount })}
              checked={undated.show}
              onClick={undated.toggle}
            />
          </div>
        </div>
      )}
    </div>
  );
}
