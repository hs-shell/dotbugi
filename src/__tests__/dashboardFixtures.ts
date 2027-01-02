import type { Assign, Vod } from '@/types';

export const NOW = new Date(2026, 9, 14, 19, 30);

const course = { courseId: '1', courseTitle: 'Database', prof: 'Kim' };

export const assign = (title: string, dueDate: string | null, extra: Partial<Assign> = {}): Assign => ({
  ...course,
  subject: 'Week 7',
  title,
  url: `https://learn.hansung.ac.kr/mod/assign/view.php?id=${title}`,
  isSubmit: false,
  dueDate,
  ...extra,
});

export const vod = (title: string, extra: Partial<Vod> = {}): Vod => ({
  ...course,
  week: 7,
  subject: 'Week 7',
  title,
  url: `https://learn.hansung.ac.kr/mod/vod/view.php?id=${title}`,
  range: '2026-10-12 00:00:00 ~ 2026-10-14 23:59:59',
  length: '10:00',
  isAttendance: 'x',
  weeklyAttendance: 'x',
  ...extra,
});
