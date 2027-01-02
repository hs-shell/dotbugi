import type { ReactNode } from 'react';
import { Check } from 'lucide-react';

interface DeleteCheckboxProps {
  checked: boolean;
  disabled: boolean;
  onChange: () => void;
  className: string;
  children: ReactNode;
}

/** 글까지 누를 수 있는 체크박스 줄 */
export default function DeleteCheckbox({ checked, disabled, onChange, className, children }: DeleteCheckboxProps) {
  return (
    <label className={`m-0 flex cursor-pointer gap-[12px] px-[16px] font-normal ${className}`}>
      <span className="relative flex h-[18px] w-[18px] shrink-0">
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={onChange}
          className="peer m-0 h-[18px] w-[18px] cursor-pointer appearance-none rounded-none border border-solid border-[#857c73] bg-white checked:border-[#7b2f31] checked:bg-[#7b2f31] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#7b2f31]"
        />
        <Check
          aria-hidden
          size={13}
          strokeWidth={3.2}
          className="pointer-events-none absolute left-[2.5px] top-[2.5px] hidden text-white peer-checked:block"
        />
      </span>
      <span className="min-w-0">{children}</span>
    </label>
  );
}
