/** 'mm:ss' 또는 'h:mm:ss' 를 초로. 그 밖의 형식은 0 */
export function parseLength(length: string): number {
  const parts = length.split(':');
  if (parts.length !== 2 && parts.length !== 3) return 0;
  return parts.reduce((total, part) => total * 60 + Number(part), 0);
}

const pad = (value: number) => String(value).padStart(2, '0');

export const formatClock = (seconds: number) => `${Math.floor(seconds / 60)}:${pad(Math.floor(seconds % 60))}`;

export function formatTimeOfDay(ms: number): string {
  const date = new Date(ms);
  return `${date.getHours()}:${pad(date.getMinutes())}`;
}

export function formatDateTime(ms: number): string {
  const date = new Date(ms);
  return `${date.getMonth() + 1}/${date.getDate()} ${formatTimeOfDay(ms)}`;
}

/** 남은 시간 표시용. 1분이 안 되게 남아도 0분으로 보이지 않게 올린다 */
export function toHoursMinutes(seconds: number): { hours: number; minutes: number } {
  const total = Math.ceil(seconds / 60);
  return { hours: Math.floor(total / 60), minutes: total % 60 };
}

/** index 번째 영상의 길이·남은 시간과, 그 영상부터 끝까지 남은 시간(초). duration 은 재생 중인 영상에서 읽은 값 */
export function playbackTimes(lengths: string[], index: number, position: number, duration: number) {
  const length = duration > 0 ? duration : parseLength(lengths[index] ?? '');
  const currentLeft = Math.max(0, length - position);
  const totalLeft = lengths.slice(index + 1).reduce((sum, value) => sum + parseLength(value), currentLeft);
  return { length, currentLeft, totalLeft };
}
