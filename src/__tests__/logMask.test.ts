import { describe, expect, it } from 'vitest';

import { createMasker, scrubSecrets } from '@/lib/logMask';
import { buildSnapshot } from '@/lib/logSnapshot';

const LMS = 'https://learn.hansung.ac.kr';
const data = {
  courses: JSON.stringify([
    { courseId: '100', courseTitle: '데이터베이스 설계', prof: '홍길동' },
    { courseId: '200', courseTitle: '운영체제 실습', prof: '김철수' },
  ]),
  trackedCourseIds: ['100'],
  knownCourseIds: ['100', '200', '300'],
  vod: [
    { courseId: '100', title: '정규화 첫 번째 강의', url: `${LMS}/mod/vod/view.php?id=100` },
    { courseId: '100', title: '인덱스', url: `${LMS}/mod/vod/view.php?id=501` },
  ],
  assign: [{ courseId: '100', title: '강의 데이터', url: `${LMS}/mod/assign/view.php?id=600` }],
};

describe('scrubSecrets', () => {
  it('removes emails, OAuth tokens and session values', () => {
    const text = scrubSecrets(
      'a.b@hansung.ac.kr ya29.a0Af_x-1 Authorization: Bearer abc.def ?access_token=xyz&token=t1 ' +
        'MoodleSession=s3cr3t; "sesskey":"k3y"'
    );
    expect(text).toBe(
      '[이메일] [토큰] Authorization: Bearer [토큰] ?access_token=[토큰]&token=[토큰] MoodleSession=[토큰]; "sesskey":"[토큰]"'
    );
  });
});

describe('createMasker', () => {
  it('replaces LMS url ids with aliases, keeping course and module ids apart', () => {
    const { url } = createMasker(data);
    expect(url(`${LMS}/course/view.php?id=100`)).toBe('/course/view.php?id=과목A');
    expect(url(`${LMS}/mod/vod/viewer.php?id=100`)).toBe('/mod/vod/viewer.php?id=영상1');
    expect(url(`${LMS}/mod/assign/index.php?id=200`)).toBe('/mod/assign/index.php?id=과목B');
    expect(url('/report/ubcompletion/user_progress.php?id=100')).toBe(
      '/report/ubcompletion/user_progress.php?id=과목A'
    );
  });

  it('numbers unknown ids stably, masks other query values and keeps only the origin of other sites', () => {
    const { url, course } = createMasker(data);
    expect(url('/mod/vod/view.php?id=999&user=홍길동')).toBe('/mod/vod/view.php?id=#1&user=*');
    expect(url('/mod/vod/view.php?id=998')).toBe('/mod/vod/view.php?id=#2');
    expect(url('/mod/vod/view.php?id=999')).toBe('/mod/vod/view.php?id=#1');
    expect(course('777')).toBe('과목#1');
    expect(url('/pluginfile.php/12/content/1/report.pdf')).toBe('/pluginfile.php/*');
    expect(url('https://example.com/홍길동?x=1')).toBe('https://example.com');
  });

  it('masks urls, course tokens, names and student numbers in text but keeps timestamps', () => {
    const { text } = createMasker(data);
    expect(
      text(
        `course:100 HTTP 404: ${LMS}/mod/quiz/index.php?id=100: 데이터베이스 설계(홍길동) 정규화 첫 번째 강의 ` +
          '2071234 at 2026-12-29T01:02:03.456Z view.php?id=5 course:55'
      )
    ).toBe(
      '과목A HTTP 404: /mod/quiz/index.php?id=과목A: 과목A(교수A) 영상1 [번호] at 2026-12-29T01:02:03.456Z /view.php?id=#1 과목#1'
    );
  });

  it('leaves short titles and fixed log wording alone', () => {
    const { text } = createMasker(data);
    expect(text('인덱스 조회')).toBe('인덱스 조회');
    expect(text('강의 데이터 새로고침 실패: 강의 데이터')).toBe('강의 데이터 새로고침 실패: 과제1');
  });

  it('continues course aliases after Z', () => {
    const ids = Array.from({ length: 27 }, (_, i) => String(i + 1));
    const { course } = createMasker({ knownCourseIds: ids });
    expect([course('26'), course('27')]).toEqual(['과목Z', '과목AA']);
  });
});

describe('buildSnapshot', () => {
  it('keeps only allowed fields and the week number of the subject', () => {
    const snapshot = JSON.parse(
      buildSnapshot(
        {
          ...data,
          vod: [{ ...data.vod[0], subject: '3주차 비밀 주제', week: 3, range: '홍길동 2026-01-01', extra: '비밀' }],
          assign: [{ ...data.assign[0], subject: 'Week 4 secret' }],
          quiz: [{ courseId: '100', title: 'y', url: '', subject: '第5回 秘密' }],
          announcements: [{ courseId: '200', title: 'untracked', url: '', date: '2026-01-01' }],
          hiddenTaskUrls: [data.assign[0].url],
        },
        createMasker(data)
      )
    );
    expect(snapshot.vod).toEqual([
      {
        course: '과목A',
        item: '영상1',
        week: 3,
        subjectWeek: 3,
        range: '? 2026-01-01',
        url: '/mod/vod/view.php?id=영상1',
      },
    ]);
    expect([snapshot.assign[0].subjectWeek, snapshot.quiz[0].subjectWeek]).toEqual([4, 5]);
    expect(snapshot.announcements).toEqual([]);
    expect(snapshot.hiddenTaskUrls).toEqual(['과제1']);
  });
});
