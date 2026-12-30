import { SHOW_ANNOUNCEMENTS_KEY } from '@/lib/announcements';
import { DASHBOARD_PLACE_KEY, toPlace } from '@/lib/dashboardPlace';
import { DESIGN_KEY, toDesign } from '@/lib/designSetting';
import { HIDE_POPUPS_KEY, toHidePopups } from '@/lib/hidePopupsSetting';
import { storedIds, storedItems, type Masker, type StoredData } from '@/lib/logMask';
import { safeLanguage } from '@/lib/logSnapshot';
import type { LogCategory, LogEntry } from '@/lib/logger';
import {
  ISSUE_LABELS,
  KIND_LABELS,
  STEP_KINDS,
  STEP_LABELS,
  type CourseRecord,
  type RefreshRecord,
} from '@/lib/refreshReport';
import { SHOW_UNDATED_KEY } from '@/lib/undatedSetting';

const RECENT_PROBLEMS = 10;

/** 요약에 필요한 설정 키 */
export const summaryKeys = () => [
  DESIGN_KEY,
  DASHBOARD_PLACE_KEY,
  'autoRefresh',
  'autoRefreshPausedUntil',
  SHOW_UNDATED_KEY,
  SHOW_ANNOUNCEMENTS_KEY,
  HIDE_POPUPS_KEY,
  'lastRequestTime',
];

function extensionInfo(): string {
  const manifest = chrome.runtime?.getManifest?.();
  if (!manifest) return '알 수 없음';
  const channel = /beta/i.test(manifest.name) ? '베타' : /dev/i.test(manifest.name) ? '개발' : '정식';
  return `${manifest.version} (${channel})`;
}

const onOff = (on: boolean) => (on ? '켬' : '끔');

function settings(data: StoredData): string[] {
  return [
    `디자인: ${toDesign(data[DESIGN_KEY]) === 'new' ? '새 디자인' : '이전 디자인'}`,
    `대시보드 위치: ${toPlace(data[DASHBOARD_PLACE_KEY]) === 'side' ? '사이드 패널' : 'LMS 화면'}`,
    `자동 새로고침: ${onOff(data.autoRefresh !== false)}${Number(data.autoRefreshPausedUntil) > Date.now() ? ' (오늘은 멈춤)' : ''}`,
    `기한 없는 영상: ${onOff(data[SHOW_UNDATED_KEY] === true)}`,
    `공지: ${onOff(data[SHOW_ANNOUNCEMENTS_KEY] !== false)}`,
    `팝업 숨기기: ${onOff(toHidePopups(data[HIDE_POPUPS_KEY]))}`,
  ];
}

function storedCounts(data: StoredData, masker: Masker): string[] {
  return storedIds(data, 'trackedCourseIds').map((courseId) => {
    const count = (kind: 'vod' | 'assign' | 'quiz' | 'announcements') =>
      storedItems(data, kind).filter((item) => item.courseId === courseId).length;
    return `${masker.course(courseId)}: 영상 ${count('vod')}, 과제 ${count('assign')}, 퀴즈 ${count('quiz')}, 공지 ${count('announcements')}`;
  });
}

function courseProblems(course: CourseRecord, masker: Masker): string[] {
  const problems: string[] = [];
  for (const kind of course.kinds) {
    const label = KIND_LABELS[kind.kind];
    if (kind.failed) problems.push(`${label} 읽기 실패${kind.reason ? ` (${masker.text(kind.reason)})` : ''}`);
    if (kind.unmatched.length) problems.push(`${label} ${kind.unmatched.length}개가 출석부와 짝이 없음`);
    if (kind.badDate) problems.push(`${label} ${kind.badDate}개의 날짜를 못 읽음`);
  }
  if (course.progressFallback) problems.push('출석부를 읽지 못해 진도로 대체');
  for (const report of course.parser) {
    const label = STEP_LABELS[report.step];
    for (const issue of ['noTitle', 'noLink', 'badDate'] as const) {
      if (report.issues[issue]) problems.push(`${label}: ${ISSUE_LABELS[issue]} ${report.issues[issue]}`);
    }
    const previous = course.kinds.find((k) => k.kind === STEP_KINDS[report.step])?.previous;
    // 요청이 실패한 단계는 표를 본 적이 없어 위의 읽기 실패로만 알린다
    if (report.ok && !report.found && previous) problems.push(`${label}: 표 없음 (저장돼 있던 항목 ${previous}개)`);
  }
  problems.push(...course.errors.map((e) => masker.text(e)));
  return problems.map((p) => `${masker.course(course.courseId)} ${p}`);
}

/** 과목마다 가장 최근 새로고침 기록에서 의심 항목을 모은다 */
function suspects(refreshes: LogEntry[], data: StoredData, masker: Masker): string[] {
  const records = refreshes.flatMap((entry) => (entry.data ? [entry.data as RefreshRecord] : []));
  const latest = new Map<string, CourseRecord>();
  for (const record of records) for (const course of record.courses) latest.set(course.courseId, course);
  const tracked = new Set(storedIds(data, 'trackedCourseIds'));
  const last = records.filter((r) => !r.aborted).at(-1);
  return [
    ...(last?.failure ? [`마지막 새로고침 전체 실패: ${masker.text(last.failure)}`] : []),
    ...[...latest.values()].filter((c) => tracked.has(c.courseId)).flatMap((c) => courseProblems(c, masker)),
  ];
}

export function buildSummary(data: StoredData, logs: Record<LogCategory, LogEntry[]>, masker: Masker): string {
  const lastRequest = Number(data.lastRequestTime);
  const problems = Object.entries(logs)
    .flatMap(([category, entries]) => entries.map((entry) => ({ ...entry, category })))
    .filter((entry) => entry.level !== 'info')
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
    .slice(-RECENT_PROBLEMS)
    .map((e) => `[${e.timestamp}] [${e.category}] [${e.level.toUpperCase()}] ${masker.text(e.message)}`);
  const section = (title: string, lines: string[]) => [``, `## ${title}`, ...(lines.length ? lines : ['없음'])];

  return [
    `확장 프로그램: ${extensionInfo()}`,
    `브라우저·OS: ${navigator.userAgent}`,
    `언어: ${safeLanguage(data.language) ?? navigator.language}`,
    `마지막 새로고침: ${lastRequest ? new Date(lastRequest).toISOString() : '없음'}`,
    `추적 과목: ${storedIds(data, 'trackedCourseIds').length}개`,
    ...section('설정', settings(data)),
    ...section('저장된 항목', storedCounts(data, masker)),
    ...section('의심 항목', suspects(logs.refresh, data, masker)),
    ...section('최근 경고·오류', problems),
  ].join('\n');
}
