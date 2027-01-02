import { logRefresh } from '@/lib/logger';
import {
  buildCourseRecord,
  failureReason,
  type PreviousItems,
  type RefreshRecord,
  type RefreshTrigger,
  type ScrapedCourse,
} from '@/lib/refreshReport';
import type { CourseBase } from '@/types';

async function loadStoredItems(): Promise<PreviousItems> {
  try {
    const stored = await chrome.storage.local.get<PreviousItems & { announcements?: PreviousItems['announcement'] }>([
      'vod',
      'assign',
      'quiz',
      'announcements',
    ]);
    return { ...stored, announcement: stored.announcements };
  } catch {
    return {};
  }
}

/**
 * 새로고침 한 번의 기록. 끝날 때(finish·abort·fail) 로그 하나를 남긴다.
 * 새로고침을 늦추거나 깨뜨리지 않도록 기다리게 하지 않고 오류는 삼킨다
 */
export function startRefreshRecord(trigger: RefreshTrigger) {
  const startedAt = Date.now();
  // 새로고침이 저장값을 바꾸기 전에 읽어 둔다
  const stored = loadStoredItems();
  const scrapes: { course: CourseBase; scraped: ScrapedCourse; previous?: PreviousItems }[] = [];
  let done = false;

  const write = async (end: Pick<RefreshRecord, 'aborted' | 'failure'>) => {
    if (done) return;
    done = true;
    const record: RefreshRecord = { trigger, durationMs: Date.now() - startedAt, ...end, courses: [] };
    try {
      // 페이지를 떠나는 중이면 기다리지 않고 짧게 남긴다
      if (!end.aborted) {
        const before = await stored;
        record.courses = scrapes.map(({ course, scraped, previous }) =>
          // 강의 페이지는 중복 제거 없이 저장한다
          buildCourseRecord(course, scraped, previous ?? before, trigger !== 'coursePage')
        );
      }
    } catch {
      // 기록을 만들지 못해도 새로고침 자체는 남긴다
    }
    await logRefresh(record);
  };

  return {
    /** previous 를 주지 않으면 chrome.storage 의 값을 이전 데이터로 본다 */
    add(course: CourseBase, scraped: ScrapedCourse, previous?: PreviousItems) {
      scrapes.push({ course, scraped, previous });
    },
    finish: () => void write({}),
    abort: () => void write({ aborted: true }),
    fail: (error: unknown) => void write({ failure: failureReason(error) }),
  };
}
