import { describeError } from '@/lib/describeError';
import { filterItemsForDisplay, filterVodsForDisplay } from '@/lib/displayFilter';
import { parseDate } from '@/lib/dateRange';
import type { scrapeCourseData } from '@/lib/fetchCourseData';
import { makeItemKey, makeVodKey } from '@/lib/generateKey';
import { scrubSecrets } from '@/lib/logMask';
import { mergeDueDateItems, mergeVodWithAttendance } from '@/lib/transformCourseData';
import type { CourseBase, ScrapeKind, ScrapeStep, StepReport, Vod } from '@/types';

// 제목·교수·페이지 글자는 담지 않는다. 개수, 주차, 사유만 담아 저장하고 내려받을 때 글로 바꾼다

export type RefreshTrigger = 'dashboard' | 'coursePage' | 'courseAdded';
type MissCause = 'missing' | 'otherWeek' | 'spacing';

export interface KindRecord {
  kind: ScrapeKind;
  lms: number;
  matched?: number;
  saved: number;
  shown?: number;
  /** 새로고침 전에 저장돼 있던 개수 */
  previous: number;
  failed?: boolean;
  reason?: string;
  unmatched: { cause: MissCause; week: number }[];
  duplicate: number;
  ended: number;
  notStarted: number;
  badDate: number;
}

export interface CourseRecord {
  courseId: string;
  kinds: KindRecord[];
  parser: Omit<StepReport, 'error'>[];
  progressFallback: boolean;
  errors: string[];
}

export interface RefreshRecord {
  trigger: RefreshTrigger;
  durationMs: number;
  aborted?: boolean;
  failure?: string;
  courses: CourseRecord[];
}

export type ScrapedCourse = Awaited<ReturnType<typeof scrapeCourseData>>;
export type PreviousItems = Partial<Record<ScrapeKind, { courseId: string }[]>>;

export const KIND_LABELS: Record<ScrapeKind, string> = {
  vod: '영상',
  assign: '과제',
  quiz: '퀴즈',
  announcement: '공지',
};

export const STEP_KINDS: Record<ScrapeStep, ScrapeKind> = {
  attendance: 'vod',
  progress: 'vod',
  vodList: 'vod',
  assign: 'assign',
  quiz: 'quiz',
  announcement: 'announcement',
};

export const STEP_LABELS: Record<ScrapeStep, string> = {
  attendance: '출석부',
  progress: '진도',
  vodList: '영상 목록',
  assign: '과제 목록',
  quiz: '퀴즈 목록',
  announcement: '공지',
};

export const ISSUE_LABELS: Record<string, string> = {
  hidden: '숨김',
  noTitle: '제목 없음',
  noLink: '링크 없음',
  noAttendance: '출석 정보 없음',
  rowError: '행 읽기 실패',
  badDate: '날짜 못 읽음',
};

const CAUSE_LABELS: Record<MissCause, string> = {
  otherWeek: '주차 다름',
  spacing: '공백 다름',
  missing: '출석부에 없음',
};

/** cause 안의 HTTP 상태가 있으면 그것만, 없으면 전체 원인 */
export function failureReason(error: unknown): string {
  const text = describeError(error);
  return scrubSecrets(text.match(/HTTP (\d{3}|3xx)/)?.[0] ?? text);
}

const isDate = (value: string) => !Number.isNaN(parseDate(value).getTime());

/** 화면 필터에서 빠진 항목을 이유별로 센다 */
function countHidden<T>(saved: T[], shown: T[], dates: (item: T) => string[]) {
  const counts = { ended: 0, notStarted: 0, badDate: 0 };
  const visible = new Set(shown);
  for (const item of saved) {
    if (visible.has(item)) continue;
    const parts = dates(item);
    if (parts.length === 0 || !parts.every(isDate)) counts.badDate++;
    else if (parts.length > 1 && parseDate(parts[0]) > new Date()) counts.notStarted++;
    else counts.ended++;
  }
  return counts;
}

const unique = <T>(items: T[], key: (item: T) => string) => [...new Map(items.map((i) => [key(i), i])).values()];

/** 출석부와 짝짓지 못한 영상의 이유. 짝짓기 규칙은 바꾸지 않고 원본 목록을 다시 본다 */
function findUnmatched(scraped: ScrapedCourse, matched: Vod[]): KindRecord['unmatched'] {
  const rest = [...matched];
  const squash = (title: string) => title.replace(/\s+/g, '');
  const attendance = scraped.vodAttendanceArray;
  return scraped.vodDataArray.flatMap((vod) => {
    const index = rest.findIndex((m) => m.url === vod.url && m.title === vod.title && m.week === vod.week);
    if (index >= 0) {
      rest.splice(index, 1);
      return [];
    }
    let cause: MissCause = 'missing';
    if (attendance.some((a) => a.title === vod.title && a.week !== vod.week)) cause = 'otherWeek';
    else if (attendance.some((a) => a.title !== vod.title && squash(a.title) === squash(vod.title))) cause = 'spacing';
    return [{ cause, week: vod.week }];
  });
}

export function buildCourseRecord(
  course: CourseBase,
  scraped: ScrapedCourse,
  previous: PreviousItems,
  dedupe: boolean
): CourseRecord {
  const { courseId } = course;
  const reports = scraped.reports ?? [];
  const failed = scraped.failed ?? [];
  const base = (kind: ScrapeKind, lms: number): KindRecord => ({
    kind,
    lms,
    saved: 0,
    previous: (previous[kind] ?? []).filter((item) => item.courseId === courseId).length,
    unmatched: [],
    duplicate: 0,
    ended: 0,
    notStarted: 0,
    badDate: 0,
  });

  const matched = mergeVodWithAttendance(course, scraped.vodDataArray, scraped.vodAttendanceArray);
  const vods = dedupe ? unique(matched, (v) => makeVodKey(courseId, v.url)) : matched;
  const shownVods = filterVodsForDisplay(vods);
  const vod: KindRecord = {
    ...base('vod', scraped.vodDataArray.length),
    matched: matched.length,
    saved: vods.length,
    shown: shownVods.length,
    unmatched: findUnmatched(scraped, matched),
    duplicate: matched.length - vods.length,
    ...countHidden(vods, shownVods, (v) => v.range?.split(' ~ ') ?? []),
  };

  const tasks = (['assign', 'quiz'] as const).map((kind): KindRecord => {
    const items = mergeDueDateItems(course, kind === 'assign' ? scraped.assignDataArray : scraped.quizDataArray);
    const saved = dedupe ? unique(items, (i) => makeItemKey(courseId, i.title, i.dueDate ?? '')) : items;
    const shown = filterItemsForDisplay(saved);
    return {
      ...base(kind, items.length),
      saved: saved.length,
      shown: shown.length,
      duplicate: items.length - saved.length,
      ...countHidden(saved, shown, (i) => (i.dueDate ? [i.dueDate] : [])),
    };
  });

  const announcementCount = scraped.announcementArray.length;
  const announcement = { ...base('announcement', announcementCount), saved: announcementCount };

  const kinds = [vod, ...tasks, announcement].map((record) => {
    if (!failed.includes(record.kind)) return record;
    // 진도·출석부보다 목록 실패가 영상을 못 읽은 직접 원인이다
    const broken = reports.filter((r) => STEP_KINDS[r.step] === record.kind && !r.ok);
    const report = broken.find((r) => r.step === 'vodList') ?? broken[0];
    return {
      ...base(record.kind, 0),
      saved: record.previous,
      failed: true,
      reason: report ? failureReason(report.error) : undefined,
    };
  });

  const ok = (step: ScrapeStep) => reports.find((r) => r.step === step)?.ok;

  return {
    courseId,
    // 공지를 주지 않는 파서에서는 줄을 만들지 않는다
    kinds: kinds.filter((k) => k.kind !== 'announcement' || k.lms || k.previous || k.failed),
    parser: reports.map(({ step, ok, found, rows, parsed, issues }) => ({ step, ok, found, rows, parsed, issues })),
    progressFallback: ok('attendance') === false && ok('progress') === true,
    errors: (scraped.errors ?? []).map((e) => scrubSecrets(describeError(e))),
  };
}

function formatUnmatched(unmatched: KindRecord['unmatched']): string[] {
  return (Object.keys(CAUSE_LABELS) as MissCause[]).flatMap((cause) => {
    const weeks = unmatched.filter((u) => u.cause === cause).map((u) => u.week);
    if (weeks.length === 0) return [];
    const perWeek = [...new Set(weeks)]
      .sort((a, b) => a - b)
      .map((week) => `${week}주차 ${weeks.filter((w) => w === week).length}`);
    return [`${CAUSE_LABELS[cause]} ${weeks.length} (${perWeek.join(', ')})`];
  });
}

function formatKind(k: KindRecord, text: (s: string) => string): string {
  if (k.failed) return `실패${k.reason ? ` (${text(k.reason)})` : ''} → 이전 데이터 ${k.previous}개 유지`;
  const flow = [`LMS ${k.lms}`];
  if (k.matched !== undefined) flow.push(`출석부 짝 ${k.matched}`);
  flow.push(`저장 ${k.saved}`);
  if (k.shown !== undefined) flow.push(`표시 ${k.shown}`);
  const excluded = formatUnmatched(k.unmatched);
  const counts = [
    ['중복', k.duplicate],
    ['기간 지남', k.ended],
    ['시작 전', k.notStarted],
    ['날짜 못 읽음', k.badDate],
  ] as const;
  excluded.push(...counts.filter(([, n]) => n > 0).map(([label, n]) => `${label} ${n}`));
  return flow.join(' → ') + (excluded.length ? ` | 제외: ${excluded.join(', ')}` : '');
}

function formatStep(r: CourseRecord['parser'][number]): string {
  const parts = [`행 ${r.rows}`, `읽음 ${r.parsed}`];
  if (!r.ok) parts.push('실패');
  if (!r.found) parts.push('표 없음');
  for (const [issue, count] of Object.entries(r.issues)) parts.push(`${ISSUE_LABELS[issue] ?? issue} ${count}`);
  return `${STEP_LABELS[r.step]}: ${parts.join(', ')}`;
}

const TRIGGER_LABELS: Record<RefreshTrigger, string> = {
  dashboard: '대시보드',
  coursePage: '강의 페이지',
  courseAdded: '과목 추가',
};

export function formatRefreshRecord(
  record: RefreshRecord,
  mask: { course: (courseId: string) => string; text: (s: string) => string }
): string {
  const state = record.aborted ? ' 중단됨' : record.failure ? ` 전체 실패: ${mask.text(record.failure)}` : '';
  const lines = [`새로고침(${TRIGGER_LABELS[record.trigger]}) ${(record.durationMs / 1000).toFixed(1)}초${state}`];
  for (const course of record.courses) {
    const name = mask.course(course.courseId);
    lines.push(...course.kinds.map((k) => `  ${name} ${KIND_LABELS[k.kind]}: ${formatKind(k, mask.text)}`));
    if (course.progressFallback) lines.push(`  ${name} 출석부를 읽지 못해 진도로 대체`);
    lines.push(...course.parser.map((r) => `  ${name} 파서 ${formatStep(r)}`));
    lines.push(...course.errors.map((e) => `  ${name} 오류: ${mask.text(e)}`));
  }
  return lines.join('\n');
}
