import { ROW_CLASS } from './SettingsRow';

interface SwitchRowProps {
  label: string;
  on: boolean;
  onChange: (on: boolean) => void;
}

/** 켜고 끄는 설정 줄 */
export default function SwitchRow({ label, on, onChange }: SwitchRowProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className={`${ROW_CLASS} cursor-pointer text-left`}
    >
      <span>{label}</span>
      <span className={`relative h-[20px] w-[34px] shrink-0 rounded-full ${on ? 'bg-[#7b2f31]' : 'bg-[#a89f94]'}`}>
        <span
          className={`absolute top-[2px] h-[16px] w-[16px] rounded-full bg-white ${on ? 'left-[16px]' : 'left-[2px]'}`}
        />
      </span>
    </button>
  );
}
