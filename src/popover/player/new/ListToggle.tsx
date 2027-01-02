import { PanelRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function ListToggle({ open, onClick }: { open: boolean; onClick: () => void }) {
  const { t } = useTranslation('player');
  const label = t(open ? 'foldList' : 'unfoldList');
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-expanded={open}
      onClick={onClick}
      className="flex h-[40px] w-[40px] shrink-0 cursor-pointer items-center justify-center"
    >
      <PanelRight aria-hidden size={19} strokeWidth={1.8} />
    </button>
  );
}
