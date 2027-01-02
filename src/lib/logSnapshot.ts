import {
  storedCourses,
  storedIds,
  storedItems,
  type ItemKind,
  type Masker,
  type StoredData,
  type StoredItem,
} from '@/lib/logMask';

const SAFE_WORDS = new Set(['O', 'X', 'o', 'x', 'T', 'Z', '출석', '결석', '지각']);

/** 날짜·시간·출석 칸은 페이지 글자라, 숫자·기호와 아는 낱말만 남기고 모양만 보여 준다 */
function safeValue(value: unknown, masker: Masker) {
  if (typeof value !== 'string') return typeof value === 'boolean' || value === null ? value : undefined;
  return masker.text(value.replace(/\p{L}+/gu, (word) => (SAFE_WORDS.has(word) ? word : '?')));
}

/** 주차 제목에서는 주차 번호만 남긴다 (한·영·일·중 표기) */
function weekOfSubject(subject: unknown): number | undefined {
  if (typeof subject !== 'string') return undefined;
  const match = subject.match(/(\d{1,2})\s*(?:주|週|周|回)|(?:week|wk)\s*(\d{1,2})|第\s*(\d{1,2})/i);
  const week = match?.[1] ?? match?.[2] ?? match?.[3];
  return week ? Number(week) : undefined;
}

const FIELDS = [
  'range',
  'dueDate',
  'length',
  'isAttendance',
  'weeklyAttendance',
  'requiredTime',
  'watchedTime',
  'isSubmit',
  'date',
];

/** 디버깅용 저장값. 허용한 필드만 옮겨 담고, 추적 중인 강좌만 넣는다 */
export function buildSnapshot(data: StoredData, masker: Masker): string {
  const tracked = new Set(storedIds(data, 'trackedCourseIds'));
  const community = new Set(storedIds(data, 'communityIds'));
  const isTracked = (item: StoredItem) => tracked.has(item.courseId);
  const courseIds = (key: string) => storedIds(data, key).map(masker.course);

  const items = (kind: ItemKind) =>
    storedItems(data, kind)
      .filter(isTracked)
      .map((item) => ({
        course: masker.course(item.courseId),
        item: masker.item(kind, item),
        week: typeof item.week === 'number' ? item.week : undefined,
        subjectWeek: weekOfSubject(item.subject),
        ...Object.fromEntries(FIELDS.map((field) => [field, safeValue(item[field], masker)])),
        url: item.url ? masker.url(item.url) : '',
      }));

  // 숨긴 항목은 주소만 저장돼 있어 같은 주소의 항목을 찾아 별칭으로 바꾼다
  const hidden = storedIds(data, 'hiddenTaskUrls').map((url) => {
    for (const kind of ['vod', 'assign', 'quiz'] as const) {
      const item = storedItems(data, kind).find((i) => i.url === url);
      if (item) return masker.item(kind, item);
    }
    return masker.url(url);
  });

  return JSON.stringify(
    {
      trackedCourseIds: courseIds('trackedCourseIds'),
      communityIds: courseIds('communityIds'),
      knownCourseIds: courseIds('knownCourseIds'),
      courses: storedCourses(data)
        .filter(isTracked)
        .map(({ courseId }) => ({ course: masker.course(courseId), isCommunity: community.has(courseId) })),
      language: safeLanguage(data.language),
      hiddenTaskUrls: hidden,
      vod: items('vod'),
      assign: items('assign'),
      quiz: items('quiz'),
      announcements: items('announcements'),
    },
    null,
    2
  );
}

export const safeLanguage = (value: unknown) =>
  typeof value === 'string' && /^[a-z]{2}(-[a-z]{2})?$/i.test(value) ? value : undefined;
