import type { CourseBase, Quiz, Vod } from '@/types';
import { abortOnLeave } from '@/lib/abortOnLeave';
import { scrapeCourseData } from '@/lib/fetchCourseData';
import { makeVodKey } from '@/lib/generateKey';
import { logger } from '@/lib/logger';
import { loadDataFromStorage, saveDataToStorage } from '@/lib/storage';
import { mergeVodWithAttendance } from '@/lib/transformCourseData';

// LMS 는 수강 기록을 30초 간격으로 받으므로 마지막 기록까지 반영된 뒤에 읽는다
const RECORD_WAIT_MS = 60_000;

const load = <T>(key: string) => new Promise<T | null>((resolve) => loadDataFromStorage<T>(key, resolve));

async function refreshAttendance({ courseId, courseTitle, prof }: CourseBase) {
  const { signal, dispose } = abortOnLeave();
  try {
    const [quizzes, communityIds] = await Promise.all([load<Quiz[]>('quiz'), load<string[]>('communityIds')]);
    const cachedQuizzes = (quizzes ?? []).filter((quiz) => quiz.courseId === courseId);
    const isCommunity = communityIds?.includes(courseId) ?? false;
    const scraped = await scrapeCourseData(courseId, cachedQuizzes, isCommunity, signal);
    const fresh = new Map(
      mergeVodWithAttendance({ courseId, courseTitle, prof }, scraped.vodDataArray, scraped.vodAttendanceArray).map(
        (vod) => [makeVodKey(courseId, vod.url), vod]
      )
    );
    if (fresh.size === 0) return;
    // 저장된 강의만 바꾼다. 읽기에 실패해도 강의가 사라지지 않고, 그사이 추적을 끈 과목도 되살아나지 않는다
    const stored = await load<Vod[]>('vod');
    if (stored) {
      saveDataToStorage(
        'vod',
        stored.map((vod) => fresh.get(makeVodKey(vod.courseId, vod.url)) ?? vod)
      );
    }
  } catch (error) {
    if (!signal.aborted) logger.course.warn(`course:${courseId}`, '시청 후 출석 조회 실패:', error);
  } finally {
    dispose();
  }
}

const timers = new Map<string, ReturnType<typeof setTimeout>>();

/** 강의를 다 본 뒤 그 과목의 출석을 다시 읽어 저장한다. 같은 과목의 강의가 이어서 끝나면 한 번만 읽는다 */
export function refreshAttendanceLater(course: CourseBase): void {
  clearTimeout(timers.get(course.courseId));
  timers.set(
    course.courseId,
    setTimeout(() => {
      timers.delete(course.courseId);
      refreshAttendance(course);
    }, RECORD_WAIT_MS)
  );
}
