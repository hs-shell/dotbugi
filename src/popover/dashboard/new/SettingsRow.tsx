import { useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

export const ROW_CLASS =
  'flex min-h-[44px] w-full items-center justify-between gap-[10px] border-t border-[#d8d2ca] px-[16px]';

interface SettingsRowProps {
  label: string;
  value?: string;
  children: ReactNode;
}

/** 누르면 아래로 펼쳐지는 설정 줄 */
export default function SettingsRow({ label, value, children }: SettingsRowProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`${ROW_CLASS} cursor-pointer text-left`}
      >
        <span>{label}</span>
        <span className="flex items-center gap-[6px] text-[#625a52]">
          {value && <span>{value}</span>}
          <ChevronDown aria-hidden size={14} className={open ? 'rotate-180' : ''} />
        </span>
      </button>
      {open && <div className="px-[16px] pb-[10px]">{children}</div>}
    </>
  );
}
