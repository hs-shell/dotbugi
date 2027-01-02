import { useId, type ReactNode } from 'react';

interface OptionCardsProps<T extends string> {
  legend: string;
  note: string;
  options: { value: T; label: string; picture: ReactNode }[];
  // 저장된 값을 읽기 전에는 null
  value: T | null;
  onChange: (value: T) => void;
  className?: string;
}

/** 그림과 이름이 있는 카드 두 장을 좌우로 놓고 하나를 고른다 */
export default function OptionCards<T extends string>(props: OptionCardsProps<T>) {
  const { legend, note, options, value, onChange, className = '' } = props;
  const name = useId();
  return (
    <fieldset className={`m-0 border-0 px-[16px] pb-[14px] pt-[12px] ${className}`}>
      <legend className="float-left w-full p-0 text-[13px] font-bold text-[#625a52]">{legend}</legend>
      <div className="clear-both grid grid-cols-2 gap-[10px] pt-[6px]">
        {options.map((option) => (
          <label
            key={option.value}
            // 고른 카드는 테두리가 1px 두꺼워지므로 나머지에 여백을 둬 크기를 맞춘다
            className={`relative flex min-w-0 cursor-pointer items-center has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#7b2f31] ${option.value === value ? 'border-2 border-[#7b2f31]' : 'm-px border border-[#857c73]'}`}
          >
            <input
              type="radio"
              name={name}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="absolute m-0 h-px w-px opacity-0"
            />
            <span aria-hidden className="block h-[44px] w-[46px] shrink-0 overflow-hidden bg-[#efe9e0]">
              {option.picture}
            </span>
            <span className="min-w-0 px-[8px] text-[13px] font-bold leading-[1.3]">{option.label}</span>
          </label>
        ))}
      </div>
      <p className="mb-0 mt-[8px] text-[12px] text-[#625a52]">{note}</p>
    </fieldset>
  );
}
