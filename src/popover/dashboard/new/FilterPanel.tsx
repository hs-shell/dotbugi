import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { Task } from '@/lib/dashboardTasks';
import type { TaskFilter } from '@/lib/taskFilters';

import { filterGroups, type FilterOption } from './filterOptions';

interface FilterPanelProps {
  tasks: Task[];
  filter: TaskFilter;
  onToggle: (option: FilterOption) => void;
}

export default function FilterPanel({ tasks, filter, onToggle }: FilterPanelProps) {
  const { t } = useTranslation('dashboard');
  return (
    <div className="max-h-[220px] shrink-0 overflow-y-auto border-b border-[#d8d2ca] px-[16px] pb-[10px] pt-[2px]">
      {filterGroups(tasks, t).map((group) => (
        <div key={group.name} role="group" aria-label={group.name} className="grid grid-cols-[48px_minmax(0,1fr)]">
          <span className="text-[12px] leading-[34px] text-[#625a52]">{group.name}</span>
          <div className="flex flex-wrap gap-x-[14px]">
            {group.options.map((option) => {
              const on = (filter[option.key] as string[]).includes(option.value);
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onToggle(option)}
                  className={`flex h-[34px] cursor-pointer items-center gap-[5px] text-[13px] ${on ? 'font-bold' : ''}`}
                >
                  <span
                    className={`flex h-[14px] w-[14px] shrink-0 items-center justify-center border text-white ${on ? 'border-[#7b2f31] bg-[#7b2f31]' : 'border-[#857c73]'}`}
                  >
                    {on && <Check aria-hidden size={11} strokeWidth={3.4} />}
                  </span>
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
