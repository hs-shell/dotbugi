// service worker 도 쓰므로 i18n 등 다른 모듈을 import 하지 않는다

/** 하이픈 구분 날짜 문자열을 Date로 변환 (Safari 호환) */
export function parseDate(str: string): Date {
  return new Date(str.replace(/-/g, '/'));
}

export function isCurrentDateInRange(dateRange: string | null) {
  if (!dateRange || !dateRange.includes(' ~ ')) return false;

  const [startStr, endStr] = dateRange.split(' ~ ');
  if (!startStr || !endStr) return false;

  const startDate = parseDate(startStr);
  const endDate = parseDate(endStr);
  const now = new Date();

  return now >= startDate && now <= endDate;
}

export function isCurrentDateByDate(date: string | null) {
  if (!date || date.length <= 1) return false;
  return new Date() <= new Date(date);
}

export function extractEndDate(range: string | null): string | null {
  if (!range) return null;
  return range.split(' ~ ')[1] ?? null;
}
