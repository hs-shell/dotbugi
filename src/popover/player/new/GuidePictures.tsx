import { Check, ListFilter } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

// 눌러야 할 곳을 두르는 와인색 테두리
const MARK = 'outline-2 outline-offset-[3px] outline-[#7b2f31]';

/** 안내에 곁들이는 작은 화면 그림. 실제 화면의 문구를 그대로 써서 언어를 따라간다 */
function Picture({ children }: { children: ReactNode }) {
  return (
    <div
      aria-hidden
      className="flex min-h-[84px] w-[190px] shrink-0 flex-col justify-center gap-[8px] border border-solid border-[#d8d2ca] bg-white px-[13px] py-[10px] text-[12px]"
    >
      {children}
    </div>
  );
}

function CheckedBox() {
  return (
    <span className="flex h-[16px] w-[16px] shrink-0 items-center justify-center bg-[#7b2f31] text-white">
      <Check size={12} strokeWidth={3.4} />
    </span>
  );
}

export function ShownCoursePicture() {
  const { t } = useTranslation(['player', 'dashboard']);
  return (
    <Picture>
      <div className="flex items-center justify-between gap-[10px]">
        <b className="min-w-0 truncate text-[13px]">{t('empty.course.example')}</b>
        <span className={`flex shrink-0 items-center gap-[6px] ${MARK}`}>
          {t('dashboard:courseToggle.show')}
          <CheckedBox />
        </span>
      </div>
    </Picture>
  );
}

export function HiddenPicture() {
  const { t } = useTranslation(['player', 'dashboard', 'common']);
  return (
    <Picture>
      <b>{t('common:hide.title')}</b>
      <div className="flex items-center justify-between gap-[10px]">
        <span className="min-w-0 truncate">{t('empty.hidden.example')}</span>
        <span className={`shrink-0 font-bold underline underline-offset-[3px] ${MARK}`}>
          {t('dashboard:settings.show')}
        </span>
      </div>
    </Picture>
  );
}

export function UndatedPicture() {
  const { t } = useTranslation(['player', 'dashboard']);
  return (
    <Picture>
      <span className={`mr-[4px] self-end ${MARK}`}>
        <ListFilter size={16} strokeWidth={1.8} />
      </span>
      <span className="flex items-center gap-[6px] font-bold">
        <CheckedBox />
        <span className="min-w-0">{t('dashboard:undated.count', { count: 2 })}</span>
      </span>
    </Picture>
  );
}
