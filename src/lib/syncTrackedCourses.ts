import type { CourseBase } from '@/types';

/**
 * 지금 강좌 목록에 맞춰 추적 과목을 정한다. 사라진 과목은 빼고, 처음 보는 과목은 더하고, 사용자가 끈 과목은 그대로 둔다.
 *
 * 메인 페이지의 토글과 대시보드, 다른 탭이 함께 부르므로 두 값을 한 번에 읽고 한 번에 쓴다.
 * 따로 읽으면 남이 막 저장한 knownCourseIds 만 새것으로 보여, 새 과목을 '사용자가 끈 과목'으로 착각해 추적이 모두 풀린다.
 */
export function syncTrackedCourses(courses: CourseBase[], callback: (trackedIds: string[]) => void): void {
  chrome.storage.local.get(['trackedCourseIds', 'knownCourseIds'], (result) => {
    const savedIds = result.trackedCourseIds as string[] | undefined;
    // 최초 사용이면 저장된 목록이 없어 비교과(커뮤니티)를 뺀 과목이 모두 처음 보는 과목이 된다
    const known = new Set(savedIds ? (result.knownCourseIds as string[] | undefined) : []);
    const currentIds = new Set(courses.map((c) => c.courseId));

    const kept = (savedIds ?? []).filter((id) => currentIds.has(id));
    const added = courses.filter((c) => !known.has(c.courseId) && !c.isCommunity).map((c) => c.courseId);
    const trackedCourseIds = [...new Set([...kept, ...added])];
    const knownCourseIds = [...new Set([...known, ...currentIds])];

    callback(trackedCourseIds);
    const changed = !savedIds || kept.length !== savedIds.length || added.length > 0;
    chrome.storage.local.set({ knownCourseIds, ...(changed && { trackedCourseIds }) });
  });
}
