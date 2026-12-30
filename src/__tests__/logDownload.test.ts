import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

const LMS = 'https://learn.hansung.ac.kr';
const store: Record<string, unknown> = {};

beforeEach(() => {
  Object.keys(store).forEach((k) => delete store[k]);
  vi.stubGlobal('chrome', {
    runtime: { getManifest: () => ({ version: '9.9.9', name: 'HSU Dotbugi (Beta)' }) },
    storage: {
      local: {
        // 읽는 데 시간이 걸려야 동시에 쓴 로그가 서로 덮는 것이 드러난다
        get: vi.fn(async (keys: string | string[]) => {
          const found = [keys].flat().filter((k) => k in store);
          const copy = structuredClone(Object.fromEntries(found.map((k) => [k, store[k]])));
          await new Promise((resolve) => setTimeout(resolve, 0));
          return copy;
        }),
        set: vi.fn(async (items: Record<string, unknown>) => void Object.assign(store, items)),
        remove: vi.fn(async () => {}),
      },
    },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function load() {
  vi.resetModules();
  const logger = await import('@/lib/logger');
  const recorder = await import('@/lib/refreshRecorder');
  return { ...logger, ...recorder };
}

/** 로그는 기다릴 수 없게 쓰이므로 개수가 찰 때까지 기다린다 */
const written = (category: string, count: number) =>
  vi.waitFor(() => expect(store[`dotbugi_logs_${category}`]).toHaveLength(count), { timeout: 10_000 });

function readBlob(blob: Blob): Promise<ArrayBuffer> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.readAsArrayBuffer(blob);
  });
}

/** 압축하지 않는 ZIP 이라 로컬 헤더를 차례로 읽으면 된다 */
async function download(downloadLogs: () => Promise<void>) {
  const blobs: Blob[] = [];
  vi.stubGlobal(
    'URL',
    class extends URL {
      static createObjectURL = (b: Blob) => (blobs.push(b), 'blob:x');
      static revokeObjectURL = () => {};
    }
  );
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  await downloadLogs();

  const buffer = await readBlob(blobs[0]);
  const view = new DataView(buffer);
  const decode = (from: number, length: number) => new TextDecoder().decode(buffer.slice(from, from + length));
  const files: [string, string][] = [];
  for (let at = 0; view.getUint32(at, true) === 0x04034b50;) {
    const size = view.getUint32(at + 18, true);
    const nameLength = view.getUint16(at + 26, true);
    files.push([decode(at + 30, nameLength), decode(at + 30 + nameLength, size)]);
    at += 30 + nameLength + size;
  }
  return files;
}

const RANGE = '2000-01-01 00:00:00 ~ 2999-01-01 00:00:00';
const course = { courseId: '45678', courseTitle: '데이터베이스 설계', prof: '홍길동' };
const scraped = {
  vodDataArray: [
    {
      week: 1,
      subject: '1주차 비밀스러운 주제',
      title: '정규화 첫 번째 강의',
      url: `${LMS}/mod/vod/view.php?id=81234`,
      range: RANGE,
      length: '10:00',
    },
    { week: 2, subject: '2주차', title: '출석부에 없는 영상', url: `${LMS}/x`, range: RANGE, length: '1:00' },
  ],
  vodAttendanceArray: [{ week: 1, title: '정규화 첫 번째 강의', isAttendance: 'X', weeklyAttendance: 'X' }],
  assignDataArray: [],
  quizDataArray: [],
  announcementArray: [],
  failed: ['assign'],
  reports: [{ step: 'assign', ok: false, found: false, rows: 0, parsed: 0, issues: {}, error: new Error('HTTP 500') }],
  errors: [],
};
scraped.reports.push({ ...scraped.reports[0], step: 'announcement', ok: true });

// 처음 불러올 때의 변환 시간이 첫 테스트의 제한 시간에 들어가지 않게
beforeAll(async () => {
  await import('@/lib/refreshRecorder');
}, 30_000);

describe('logger', { timeout: 20_000 }, () => {
  it('loses nothing when entries are written at the same time', async () => {
    const { logger, getLogs } = await load();
    for (let i = 0; i < 20; i++) logger.course.info(`${i}`);
    await written('course', 20);
    expect((await getLogs()).course.map((l) => l.message)).toEqual(Array.from({ length: 20 }, (_, i) => `${i}`));
  });

  it('writes the error name and the whole cause chain, scrubbed', async () => {
    const { logger, getLogs } = await load();
    const root = new TypeError('Failed to fetch a@b.com');
    logger.course.error(new Error('과제 조회 실패', { cause: new Error('retry', { cause: root }) }));
    await written('course', 1);
    expect((await getLogs()).course[0].message).toBe(
      '과제 조회 실패 (cause: retry (cause: TypeError: Failed to fetch [이메일]))'
    );
  });

  it('writes one short entry for an aborted refresh', async () => {
    const { startRefreshRecord, getLogs } = await load();
    const record = startRefreshRecord('dashboard');
    record.abort();
    record.finish();
    await written('refresh', 1);
    expect((await getLogs()).refresh.map((l) => l.data)).toEqual([
      { trigger: 'dashboard', durationMs: expect.any(Number), aborted: true, courses: [] },
    ]);
  });
});

describe('downloadLogs masking', () => {
  beforeEach(() => {
    Object.assign(store, {
      courses: JSON.stringify([course]),
      trackedCourseIds: ['45678'],
      knownCourseIds: ['45678'],
      vod: [{ ...course, ...scraped.vodDataArray[0], isAttendance: 'X', weeklyAttendance: 'X' }],
      assign: [
        {
          ...course,
          subject: '비밀스러운 주제',
          title: '릴레이션 정규화 보고서',
          url: `${LMS}/mod/assign/view.php?id=92345`,
          dueDate: '2999-01-01 00:00',
          isSubmit: false,
        },
      ],
      announcements: [
        {
          ...course,
          title: '중간고사 일정 안내',
          url: `${LMS}/mod/ubboard/article.php?id=73456&bwid=5`,
          date: '2026-01-01',
        },
      ],
      hiddenTaskUrls: [`${LMS}/mod/assign/view.php?id=92345`],
      webAuthToken: 'ya29.stored-token',
      design: 'classic',
      autoRefresh: false,
      lastRequestTime: '1700000000000',
      // 예전 버전이 가리지 않고 남긴 로그
      dotbugi_logs_calendar: [
        {
          timestamp: '2026-01-01T00:00:00.000Z',
          level: 'error',
          message: `student@hansung.ac.kr Bearer abc123token 2071234 홍길동 릴레이션 정규화 보고서 ${LMS}/course/view.php?id=45678`,
        },
      ],
    });
  });

  it('puts no raw name, title, id, email, token or student number in any file', async () => {
    const { startRefreshRecord, downloadLogs } = await load();
    const record = startRefreshRecord('dashboard');
    record.add(course, scraped as never);
    record.finish();
    await written('refresh', 1);

    const [[, summary]] = await download(downloadLogs);

    for (const line of [
      '확장 프로그램: 9.9.9 (베타)',
      '브라우저·OS: ',
      '언어: ',
      '마지막 새로고침: 2023-11-14T22:13:20.000Z',
      '추적 과목: 1개',
      '디자인: 이전 디자인',
      '대시보드 위치: LMS 화면',
      '자동 새로고침: 끔',
      '기한 없는 영상: 끔',
      '공지: 켬',
      '팝업 숨기기: 끔',
      '과목A: 영상 1, 과제 1, 퀴즈 0, 공지 1',
      '과목A 영상 1개가 출석부와 짝이 없음',
      '과목A 과제 읽기 실패 (HTTP 500)',
      '과목A 공지: 표 없음 (저장돼 있던 항목 1개)',
      '[calendar] [ERROR] [이메일] Bearer [토큰] [번호] 교수A 과제1 /course/view.php?id=과목A',
    ]) {
      expect(summary).toContain(line);
    }
  });
});
