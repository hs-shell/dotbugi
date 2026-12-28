import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { TaskFilter } from '@/lib/taskFilters';

import { activeOptions, type FilterOption } from './filterOptions';

interface ActiveFiltersProps {
  filter: TaskFilter;
  onToggle: (option: FilterOption) => void;
}

/** 필터 패널을 닫아도 적용 중인 조건이 보이게 한다 */
export default function ActiveFilters({ filter, onToggle }: ActiveFiltersProps) {
  const { t } = useTranslation('dashboard');
  return (
    <div
      role="group"
      aria-label={t('filter.applied')}
      className="flex shrink-0 flex-wrap gap-[6px] px-[16px] pb-[8px] pt-[2px]"
    >
      {activeOptions(filter, t).map((option) => (
        <button
          key={`${option.key}-${option.value}`}
          type="button"
          aria-label={t('filter.remove', { name: option.label })}
          onClick={() => onToggle(option)}
          className="flex h-[28px] cursor-pointer items-center gap-[6px] bg-[#7b2f31] pl-[10px] pr-[8px] text-[13px] font-bold text-white"
        >
          {option.label}
          <X aria-hidden size={12} strokeWidth={2.4} />
        </button>
      ))}
    </div>
  );
}
