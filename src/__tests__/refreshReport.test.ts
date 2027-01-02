import { describe, expect, it } from 'vitest';

import { buildCourseRecord, formatRefreshRecord, type ScrapedCourse } from '@/lib/refreshReport';

const COURSE = { courseId: '123', courseTitle: '자료구조 이론', prof: '교수' };
const NOW = '2000-01-01 00:00:00 ~ 2999-01-01 00:00:00';
const PAST = '2000-01-01 00:00:00 ~ 2000-02-01 00:00:00';

const video = (title: string, week: number, url = title, range = NOW) => ({
  title,
  week,
  url,
  range,
  subject: `${week}주차`,
  length: '10:00',
});
const attendance = (title: string, week: number) => ({ title, week, isAttendance: 'X', weeklyAttendance: 'X' });

const scrape = (over: Partial<Record<keyof ScrapedCourse, unknown>> = {}) =>
  ({
    vodDataArray: [],
    vodAttendanceArray: [],
    assignDataArray: [],
    quizDataArray: [],
    announcementArray: [],
    failed: [],
    reports: [],
    errors: [],
    ...over,
  }) as ScrapedCourse;

const format = (scraped: ScrapedCourse, previous = {}) =>
  formatRefreshRecord(
    { trigger: 'dashboard', durationMs: 1200, courses: [buildCourseRecord(COURSE, scraped, previous, true)] },
    { course: (id) => `course:${id}`, text: (s) => s }
  );

describe('refresh record', () => {
  it('counts each step without parser reports', () => {
    const text = format(
      scrape({
        vodDataArray: [video('A', 1), video('B', 2, 'B', PAST), video('A', 1)],
        vodAttendanceArray: [attendance('A', 1), attendance('B', 2), attendance('A', 1)],
        assignDataArray: [
          { title: 'late', url: 'a', dueDate: '2000-01-01 00:00' },
          { title: 'odd', url: 'b', dueDate: '내일' },
        ],
      })
    );
    expect(text).toBe(
      [
        '새로고침(대시보드) 1.2초',
        '  course:123 영상: LMS 3 → 출석부 짝 3 → 저장 2 → 표시 1 | 제외: 중복 1, 기간 지남 1',
        '  course:123 과제: LMS 2 → 저장 2 → 표시 0 | 제외: 기간 지남 1, 날짜 못 읽음 1',
        '  course:123 퀴즈: LMS 0 → 저장 0 → 표시 0',
      ].join('\n')
    );
  });

  it('says why videos were not matched, by week', () => {
    const text = format(
      scrape({
        vodDataArray: [video('moved', 2), video('spaced  out', 3), video('gone', 4), video('gone too', 3)],
        vodAttendanceArray: [attendance('moved', 9), attendance('spaced out', 3)],
      })
    );
    expect(text).toContain('제외: 주차 다름 1 (2주차 1), 공백 다름 1 (3주차 1), 출석부에 없음 2 (3주차 1, 4주차 1)');
  });

  it('reports a failed kind with its reason, the kept data and the parser report', () => {
    const cause = new Error('과제 조회 실패', { cause: new Error('HTTP 404: /mod/assign/index.php?id=123') });
    const step = { found: true, rows: 0, parsed: 0, issues: {} };
    const text = format(
      scrape({
        failed: ['assign'],
        errors: [cause],
        reports: [
          { ...step, step: 'attendance', ok: false, found: false },
          { ...step, step: 'progress', ok: true },
          { ...step, step: 'assign', ok: false, error: cause },
          { ...step, step: 'quiz', ok: true, rows: 2, parsed: 1, issues: { noLink: 1 } },
        ],
      }),
      { assign: Array.from({ length: 5 }, () => ({ courseId: '123' })) }
    );
    expect(text).toContain('course:123 과제: 실패 (HTTP 404) → 이전 데이터 5개 유지');
    expect(text).toContain('course:123 출석부를 읽지 못해 진도로 대체');
    expect(text).toContain('course:123 파서 출석부: 행 0, 읽음 0, 실패, 표 없음');
    expect(text).toContain('course:123 파서 퀴즈 목록: 행 2, 읽음 1, 링크 없음 1');
    expect(text).toContain('course:123 오류: 과제 조회 실패 (cause: HTTP 404');
  });
});
