import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';

import { useCourseData } from '@/hooks/useCourseData';
import { useGetCourses } from '@/hooks/useGetCourses';
import type { Notifications } from '@/hooks/useNotifications';
import { diffTrackedCourseIds } from '@/lib/diffTrackedCourseIds';
import type { CourseBase } from '@/types';

/** 추적 과목의 데이터를 불러오고, 강의 목록 토글로 바뀐 과목을 반영한다 */
export function useTrackedCourseData(
  { pushNotification, updateNotification }: Notifications,
  coursesDocument?: Document
) {
  // useCourseData 가 useGetCourses 의 결과를 받으므로, 초기화 콜백은 ref 를 거쳐 나중에 정해지는 loadInitialData 를 부른다.
  const loadInitialDataRef = useRef<((courses: CourseBase[]) => void) | null>(null);
  // 토글 비교 기준(아래 스토리지 리스너). 초기화 콜백에서 바로 잡아야 커밋 전에 온 변경도 놓치지 않는다
  const trackedIdsRef = useRef<string[] | null>(null);
  // 리스너가 과목 이름을 찾는 목록. allCourses state 는 커밋 전이거나 구독 시점 값일 수 있어,
  // 비교 기준과 같은 순간에 잡아야 초기화 직후 온 토글도 과목을 찾는다 (전체 과목은 초기화 때 한 번만 정해진다)
  const allCoursesRef = useRef<CourseBase[]>([]);
  const handleCoursesInitialized = useCallback((courses: CourseBase[], allCourses: CourseBase[]) => {
    allCoursesRef.current = allCourses;
    trackedIdsRef.current = courses.map((c) => c.courseId);
    loadInitialDataRef.current?.(courses);
  }, []);
  const { trackedCourses, trackedCourseIds, isInitialized } = useGetCourses(handleCoursesInitialized, coursesDocument);

  const courseData = useCourseData(trackedCourses);
  const { loadInitialData, addCourseData, removeCourseData, pendingCourseIds } = courseData;
  // MOCK_COURSES 모드는 useGetCourses 의 마운트 effect 에서 초기화 콜백을 부르므로, 그보다 먼저 도는 layout effect 로 연결한다.
  useLayoutEffect(() => {
    loadInitialDataRef.current = loadInitialData;
  }, [loadInitialData]);

  // 강의 목록 토글이 trackedCourseIds 를 바꾸면(스토리지 변경 이벤트) 그 자리에서 데이터 추가/삭제와 알림을 처리한다.
  // 비교 기준은 마지막으로 반영된 목록이다. 초기화 전(null)에 온 변경은 초기 로드가 처리하므로 기준만 잡는다.
  const courseNotifMapRef = useRef<Map<string, string>>(new Map());
  useEffect(() => {
    trackedIdsRef.current = isInitialized ? trackedCourseIds : null;
  }, [isInitialized, trackedCourseIds]);

  useEffect(() => {
    const listener = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      const nextIds = changes.trackedCourseIds?.newValue as string[] | undefined;
      if (!nextIds) return;
      const prevIds = trackedIdsRef.current;
      // 렌더 반영 전에 연달아 바뀌어도 직전 변경을 기준으로 비교하도록 바로 갱신한다.
      trackedIdsRef.current = nextIds;
      if (prevIds === null) return;

      const { added, removed } = diffTrackedCourseIds(prevIds, nextIds);
      for (const id of added) {
        const course = allCoursesRef.current.find((c) => c.courseId === id);
        if (!course) continue;
        addCourseData(course);
        const notifId = pushNotification({
          type: 'loading',
          messageKey: 'courses.adding',
          messageParams: { name: course.courseTitle },
        });
        courseNotifMapRef.current.set(id, notifId);
      }

      for (const id of removed) {
        removeCourseData(id);
        const course = allCoursesRef.current.find((c) => c.courseId === id);
        if (course) {
          pushNotification({
            type: 'warning',
            messageKey: 'courses.removed',
            messageParams: { name: course.courseTitle },
            autoDismiss: true,
          });
        }
      }
    };
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }, [addCourseData, removeCourseData, pushNotification]);

  // 과목 추가 fetch 완료 시 알림을 loading → success로 전환
  useEffect(() => {
    courseNotifMapRef.current.forEach((notifId, courseId) => {
      if (!pendingCourseIds.has(courseId)) {
        updateNotification(notifId, {
          type: 'success',
          messageKey: 'courses.added',
          autoDismiss: true,
        });
        courseNotifMapRef.current.delete(courseId);
      }
    });
  }, [pendingCourseIds, updateNotification]);

  return { ...courseData, trackedCourses };
}
