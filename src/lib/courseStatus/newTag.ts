import i18n from '@/i18n';
import { PAGE_RESET } from '@/lib/pageStyle';

/** 새 디자인의 태그 문구. percent 는 보다 만 강의, due 는 남은 시간을 붙일 마감 */
export interface TagInfo {
  key: string;
  percent?: number;
  due?: string | null;
}

export type TagType = 'completed' | 'inProgress' | 'late' | 'absent' | 'urgent' | 'pending' | 'hidden';

const MS_PER_MINUTE = 1000 * 60;
const MS_PER_HOUR = MS_PER_MINUTE * 60;
const MS_PER_DAY = MS_PER_HOUR * 24;

const t = (key: string, options?: Record<string, unknown>) =>
  i18n.t(`courseStatus.tag.${key}`, { ns: 'common', ...options });

export const NEW_TAG_STYLE = `${PAGE_RESET}
  position:relative;display:inline-flex;align-items:center;flex:none;height:21px;padding:1px 6px 0;overflow:hidden;
  font-size:12px;line-height:1;font-weight:500;white-space:nowrap;vertical-align:middle;border:1px solid;`;

const solid = (bg: string, text: string) => `background:${bg};color:${text};border-color:${bg};`;
const OUTLINE = 'background:#ffffff;color:#26211c;border-color:#26211c;';

// 색은 상태만 나타낸다: 완료는 초록, 24시간 안은 와인, 지난 것은 회색, 나머지는 테두리만
const COLORS: Record<TagType, string> = {
  completed: solid('#dcebe0', '#1f5c36'),
  urgent: solid('#7b2f31', '#ffffff'),
  absent: solid('#e6e0d8', '#4a423a'),
  late: solid('#e6e0d8', '#4a423a'),
  inProgress: OUTLINE,
  pending: OUTLINE,
  hidden: 'background:#ffffff;color:#6b6259;border:1px dashed #857c73;',
};

function timeLeft(due: string): string {
  const diff = new Date(due).getTime() - Date.now();
  if (!(diff > 0)) return '';
  if (diff >= MS_PER_DAY) return t('daysLeft', { days: Math.floor(diff / MS_PER_DAY) });
  if (diff >= MS_PER_HOUR) return t('hoursLeft', { hours: Math.floor(diff / MS_PER_HOUR) });
  return t('minutesLeft', { minutes: Math.floor(diff / MS_PER_MINUTE) });
}

/** 보다 만 강의의 진행 막대 */
function progressBar(percent: number, isUrgent: boolean): HTMLElement {
  const track = document.createElement('span');
  track.setAttribute('aria-hidden', 'true');
  track.style.cssText = `position:absolute;left:0;right:0;bottom:0;height:4px;display:block;
    background:${isUrgent ? '#a86a6b' : '#e6e0d8'};`;
  const fill = document.createElement('span');
  fill.style.cssText = `display:block;height:4px;width:${percent}%;background:${isUrgent ? '#ffffff' : '#7b2f31'};`;
  track.append(fill);
  return track;
}

export function createNewTag(type: TagType, { key, percent, due }: TagInfo): HTMLElement {
  const tag = document.createElement('span');
  tag.textContent = [t(key, percent === undefined ? {} : { percent }), due ? timeLeft(due) : '']
    .filter(Boolean)
    .join(' · ');
  tag.style.cssText = `${NEW_TAG_STYLE}margin-left:8px;${COLORS[type]}`;
  if (percent !== undefined) {
    tag.style.height = '25px';
    tag.style.paddingBottom = '4px';
    tag.append(progressBar(percent, type === 'urgent'));
  }
  return tag;
}
