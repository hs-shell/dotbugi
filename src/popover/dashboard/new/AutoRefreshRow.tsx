import { useTranslation } from 'react-i18next';

import type { AutoRefreshMode } from '@/lib/autoRefreshSetting';

const OPTIONS: { mode: AutoRefreshMode; label: string }[] = [
  { mode: 'on', label: 'autoRefresh.hourly' },
  { mode: 'today', label: 'autoRefresh.pauseToday' },
  { mode: 'off', label: 'autoRefresh.off' },
];

interface AutoRefreshRowProps {
  mode: AutoRefreshMode;
  onChange: (mode: AutoRefreshMode) => void;
}

export default function AutoRefreshRow({ mode, onChange }: AutoRefreshRowProps) {
  const { t } = useTranslation('common');
  return (
    <div className="border-t border-[#d8d2ca] px-[16px] pb-[12px] pt-[11px]">
      <span>{t('autoRefresh.label')}</span>
      <div role="group" aria-label={t('autoRefresh.label')} className="mt-[8px] flex gap-[6px]">
        {OPTIONS.map((option) => (
          <button
            key={option.mode}
            type="button"
            aria-pressed={mode === option.mode}
            onClick={() => onChange(option.mode)}
            className={`h-[36px] min-w-0 flex-1 cursor-pointer border px-[4px] text-[13px] ${mode === option.mode ? 'border-[#7b2f31] bg-[#7b2f31] font-bold text-white' : 'border-[#857c73]'}`}
          >
            {t(option.label)}
          </button>
        ))}
      </div>
      {mode === 'today' && <p className="mb-0 mt-[8px] text-[12px] text-[#625a52]">{t('autoRefresh.pauseNote')}</p>}
    </div>
  );
}
