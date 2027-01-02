import { useTranslation } from 'react-i18next';

import { TASK_KINDS, type TaskKind } from '@/lib/dashboardTasks';

interface KindTabsProps {
  active: TaskKind | 'all';
  /** 불러오는 중에는 null. 0 이면 할 일이 없는 것으로 읽힌다 */
  counts: Record<TaskKind | 'all', number> | null;
  onSelect: (kind: TaskKind | 'all') => void;
}

export default function KindTabs({ active, counts, onSelect }: KindTabsProps) {
  const { t } = useTranslation('dashboard');
  return (
    <nav
      aria-label={t('tabs.label')}
      className="flex shrink-0 justify-start gap-[clamp(10px,4%,20px)] overflow-x-auto border-b border-[#d8d2ca] px-[16px]"
    >
      {(['all', ...TASK_KINDS] as const).map((kind) => (
        <button
          key={kind}
          type="button"
          aria-pressed={active === kind}
          onClick={() => onSelect(kind)}
          className={`dotbugi-text-button flex h-[44px] shrink-0 cursor-pointer items-center gap-[5px] whitespace-nowrap border-b-2 pt-[2px] text-[14px] ${
            active === kind ? 'border-[#26211c] font-bold text-[#26211c]' : 'border-transparent text-[#575d69]'
          }`}
        >
          <span>{t(`tabs.${kind}`)}</span>
          {counts && <span>{counts[kind]}</span>}
        </button>
      ))}
    </nav>
  );
}
