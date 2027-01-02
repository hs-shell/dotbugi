import type { TaskTone } from '@/lib/dueStatus';

// 색은 상태만 나타낸다: 완료는 초록, 24시간 안은 와인, 나머지는 테두리만
export const TONE_BOX: Record<TaskTone, string> = {
  done: 'border-[#dcebe0] bg-[#dcebe0] text-[#1f5c36]',
  soon: 'border-[#7b2f31] bg-[#7b2f31] text-white',
  left: 'border-[#26211c] bg-white text-[#26211c]',
};

/** 보다 만 영상의 태그. 본 만큼 왼쪽부터 채운다 */
export const watchFill = (tone: TaskTone, percent: number) => {
  const [filled, rest] = tone === 'soon' ? ['#7b2f31', '#a35557'] : ['#dccfb9', '#ffffff'];
  return `linear-gradient(to right, ${filled} ${percent}%, ${rest} ${percent}%)`;
};

export const TONE_TEXT: Record<TaskTone, string> = {
  done: 'text-[#1f5c36]',
  soon: 'text-[#7b2f31]',
  left: 'text-[#625a52]',
};
