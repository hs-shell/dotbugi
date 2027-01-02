import { isAttended } from '@/lib/attendance';
import { makeVodGroupKey } from '@/lib/generateKey';
import type { Assign, Quiz, Vod } from '@/types';

/** 남은 일 개수. 강의는 주차 묶음, 과제·퀴즈는 항목 하나 */
export function countTasks(vods: Vod[], assigns: Assign[], quizzes: Quiz[]): number {
  const unattendedGroups = new Set<string>();
  for (const v of vods) {
    if (!isAttended(v.weeklyAttendance)) {
      unattendedGroups.add(makeVodGroupKey(v.courseId, v.subject, v.range));
    }
  }
  const unsubmittedAssigns = assigns.filter((a) => !a.isSubmit).length;
  const unsubmittedQuizzes = quizzes.filter((q) => !q.isSubmit).length;
  return unattendedGroups.size + unsubmittedAssigns + unsubmittedQuizzes;
}
