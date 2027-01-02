import { isAttended } from '@/lib/attendance';
import { extractEndDate } from '@/lib/dateRange';
import { makeItemKey, makeVodGroupKey } from '@/lib/generateKey';
import type { Assign, Quiz, Vod } from '@/types';

export type TaskKind = 'vod' | 'assign' | 'quiz';

export const TASK_KINDS: TaskKind[] = ['vod', 'assign', 'quiz'];

/** 목록 한 줄. 강의는 주차 묶음, 과제·퀴즈는 항목 하나 */
export interface Task {
  id: string;
  kind: TaskKind;
  courseId: string;
  courseTitle: string;
  prof: string;
  title: string;
  due: Date | null;
  done: boolean;
  /** 숨길 때 저장하는 주소 (묶음이면 영상 전부) */
  urls: string[];
  /** 강의 묶음의 영상 (과제·퀴즈는 빈 배열) */
  videos: Vod[];
}

function toDate(value: string | null): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function vodTasks(vods: Vod[]): Task[] {
  const groups = new Map<string, Vod[]>();
  for (const vod of vods) {
    const key = makeVodGroupKey(vod.courseId, vod.subject, vod.range);
    groups.set(key, [...(groups.get(key) ?? []), vod]);
  }
  return [...groups].map(([key, videos]) => {
    const [first] = videos;
    return {
      id: `vod-${key}`,
      kind: 'vod' as const,
      courseId: first.courseId,
      courseTitle: first.courseTitle,
      prof: first.prof,
      title: first.subject,
      due: toDate(extractEndDate(first.range)),
      done: isAttended(first.weeklyAttendance),
      urls: videos.map((v) => v.url),
      videos: [...videos].sort((a, b) => Number(isAttended(a.isAttendance)) - Number(isAttended(b.isAttendance))),
    };
  });
}

function dueDateTask(item: Assign | Quiz, kind: 'assign' | 'quiz'): Task {
  return {
    id: `${kind}-${makeItemKey(item.courseId, item.title, item.dueDate ?? '')}`,
    kind,
    courseId: item.courseId,
    courseTitle: item.courseTitle,
    prof: item.prof,
    title: item.title,
    due: toDate(item.dueDate),
    done: item.isSubmit,
    urls: [item.url],
    videos: [],
  };
}

/** 마감이 이른 순, 기한 없는 것은 뒤로 */
export const compareByDue = (a: Task, b: Task) =>
  (a.due?.getTime() ?? Number.MAX_SAFE_INTEGER) - (b.due?.getTime() ?? Number.MAX_SAFE_INTEGER);

export function toTasks(vods: Vod[], assigns: Assign[], quizzes: Quiz[]): Task[] {
  const lectures = vodTasks(vods);
  return [
    ...lectures.filter((task) => task.due),
    ...assigns.map((a) => dueDateTask(a, 'assign')),
    ...quizzes.map((q) => dueDateTask(q, 'quiz')),
    // 기한 없는 강의는 기한 없는 과제·퀴즈 뒤에 둔다 (정렬이 같은 기한의 순서를 지킨다)
    ...lectures.filter((task) => !task.due),
  ].sort(compareByDue);
}
