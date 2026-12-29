import type { CourseBase } from '@dotbugi/lms-parser';

// 파서와 공유하는 타입은 패키지를 단일 출처로 삼아 정의가 어긋나지 않게 한다
export type { CourseBase, VodAttendanceData } from '@dotbugi/lms-parser';

export type Vod = CourseBase & {
  week: number;
  subject: string;
  title: string;
  url: string;
  range: string | null;
  length: string;
  isAttendance: string;
  weeklyAttendance: string;
  requiredTime?: string;
  watchedTime?: string;
};

export type Assign = CourseBase & {
  subject: string;
  title: string;
  url: string;
  isSubmit: boolean;
  dueDate: string | null;
};

export type Quiz = CourseBase & {
  subject: string;
  title: string;
  url: string;
  dueDate: string | null;
  isSubmit: boolean;
};

export type Announcement = {
  courseId: string;
  courseTitle: string;
  title: string;
  url: string;
  /** 작성일 (YYYY-MM-DD) */
  date: string;
};

/** 강좌에서 따로 읽는 데이터 종류. 파서 다음 버전이 나오면 패키지 타입으로 옮긴다 */
export type ScrapeKind = 'vod' | 'assign' | 'quiz' | 'announcement';

/** 파서가 읽으면서 센 값. 파서 다음 버전이 나오면 패키지 타입으로 옮긴다 */
export type ScrapeStep = 'attendance' | 'progress' | 'vodList' | 'assign' | 'quiz' | 'announcement';

export type StepReport = {
  step: ScrapeStep;
  ok: boolean;
  found: boolean;
  rows: number;
  parsed: number;
  issues: Partial<Record<string, number>>;
  error?: unknown;
};

export type TimeDifferenceResult = {
  message: string;
  status: 'noInfo' | 'expired' | 'daysLeft' | 'urgent' | 'invalid';
  borderColor: string;
  borderLeftColor: string;
  textColor: string;
};

export interface Filters {
  courseTitles: string[];
  attendanceStatuses?: string[];
  submitStatuses?: boolean[];
}

export enum TAB_TYPE {
  VIDEO = 'VIDEO',
  ASSIGN = 'ASSIGN',
  QUIZ = 'QUIZ',
  SETTING = 'SETTING',
}
