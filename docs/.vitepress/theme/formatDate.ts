/** `2026-11-20` 을 언어별 숫자 날짜로 바꾼다. 시간대에 따라 하루가 밀리지 않도록 UTC 로 고정 */
export const formatDate = (isoDate: string, lang: string) =>
  new Intl.DateTimeFormat(lang, { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' }).format(
    new Date(isoDate)
  );
