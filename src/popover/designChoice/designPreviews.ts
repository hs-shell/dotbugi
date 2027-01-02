import classicEn from '@/assets/design-classic-en.webp';
import classicJa from '@/assets/design-classic-ja.webp';
import classicKo from '@/assets/design-classic-ko.webp';
import classicZh from '@/assets/design-classic-zh.webp';
import newEn from '@/assets/design-new-en.webp';
import newJa from '@/assets/design-new-ja.webp';
import newKo from '@/assets/design-new-ko.webp';
import newZh from '@/assets/design-new-zh.webp';
import type { LanguageCode } from '@/i18n';
import type { Design } from '@/lib/designSetting';

/** 디자인을 고를 때 보여 주는 언어별 화면 사진 */
export const DESIGN_PREVIEWS: Record<LanguageCode, Record<Design, string>> = {
  ko: { classic: classicKo, new: newKo },
  en: { classic: classicEn, new: newEn },
  ja: { classic: classicJa, new: newJa },
  zh: { classic: classicZh, new: newZh },
};
