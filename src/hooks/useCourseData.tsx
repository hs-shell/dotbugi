import { useState, useEffect, useCallback, useRef } from 'react';
import { Announcement, Vod, Assign, Quiz, CourseBase, ScrapeKind } from '@/types';
import { storeAnnouncements } from '@/lib/announcements';
import { storeAbsences, type AbsenceRead } from '@/lib/absences';
import { loadDataFromStorage, saveDataToStorage } from '@/lib/storage';
import { scrapeCourseData } from '@/lib/fetchCourseData';
import { filterItemsForDisplay, filterVodsForDisplay } from '@/lib/displayFilter';
import { makeItemKey, makeVodKey } from '@/lib/generateKey';
import { mergeVodWithAttendance, mergeDueDateItems, withCourse } from '@/lib/transformCourseData';
import { deduplicateInto } from '@/lib/deduplicateInto';
import { loadMockData } from '@/mocks/loadMockData';
import { logger } from '@/lib/logger';
import { abortOnLeave } from '@/lib/abortOnLeave';
import { startRefreshRecord } from '@/lib/refreshRecorder';
import { isSameData } from '@/lib/isSameData';
import { loadAutoRefresh, saveAutoRefresh, REFRESH_REQUEST_KEY } from '@/lib/autoRefreshSetting';
import {
  REFRESH_INTERVAL_MS,
  CACHE_TTL_MINUTES,
  CACHE_TTL_MS,
  getLastRequestTime,
  setLastRequestTime,
  clearLastRequestTime,
} from '@/lib/cache';

function ofCourses<T extends { courseId: string }>(items: T[], courses: CourseBase[]): T[] {
  const ids = new Set(courses.map((c) => c.courseId));
  return items.filter((item) => ids.has(item.courseId));
}

/** 내용이 같으면 이전 배열을 유지해, 이 컨텍스트가 쓴 값이 되돌아와도 다시 그리지 않는다 */
const replaceIfChanged =
  <T,>(next: T[]) =>
  (prev: T[]) =>
    isSameData(prev, next) ? prev : next;

export function useCourseData(courses: CourseBase[]) {
  const [vods, setVods] = useState<Vod[]>([]);
  const [assigns, setAssigns] = useState<Assign[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  // 비동기 함수 refreshCourseData 에서 최신 quizzes 를 읽기 위한 ref. 렌더 중에는 ref 를 바꿀 수 없으므로 화면 반영 후에 갱신한다.
  const quizzesRef = useRef(quizzes);
  useEffect(() => {
    quizzesRef.current = quizzes;
  }, [quizzes]);
  // 새로고침 저장 시점의 추적 과목 — 새로고침 도중 추적을 끈 과목을 storage 에 되살리지 않기 위해
  const coursesRef = useRef(courses);
  useEffect(() => {
    coursesRef.current = courses;
  }, [courses]);
  const [refreshTime, setRefreshTime] = useState<number | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [remainingTime, setRemainingTime] = useState(0);
  const [isError, setIsError] = useState(false);
  const [pendingCourseIds, setPendingCourseIds] = useState<Set<string>>(new Set());
  const [autoRefresh, setAutoRefreshState] = useState(true);
  useEffect(() => {
    loadAutoRefresh().then(setAutoRefreshState);
  }, []);
  const setAutoRefresh = useCallback((enabled: boolean) => {
    setAutoRefreshState(enabled);
    saveAutoRefresh(enabled);
  }, []);
  // 초기 로드(또는 그에 준하는 첫 과목 추가)가 끝났는지
  const initialLoadDone = useRef(false);
  // 새로고침 중복 실행을 막고, 진행 중에는 저장소 변경을 화면에 반영하지 않는다
  const refreshingRef = useRef(false);

  const useMockData = import.meta.env.VITE_MOCK && !import.meta.env.VITE_MOCK_COURSES;

  const applyMock = useCallback(async () => {
    const mock = await loadMockData();
    setVods(mock.vods);
    setAssigns(mock.assigns);
    setQuizzes(mock.quizzes);
  }, []);

  useEffect(() => {
    if (!useMockData) return;
    let cancelled = false;
    loadMockData().then((mock) => {
      if (cancelled) return;
      setVods(mock.vods);
      setAssigns(mock.assigns);
      setQuizzes(mock.quizzes);
      setRefreshTime(Date.now());
      setRemainingTime(5);
    });
    return () => {
      cancelled = true;
    };
  }, [useMockData]);

  // 저장 형태의 데이터를 추적 과목·표시 기간으로 걸러 화면에 올린다
  const showData = useCallback(
    (targetCourses: CourseBase[], data: { vod?: Vod[] | null; assign?: Assign[] | null; quiz?: Quiz[] | null }) => {
      const { vod, assign, quiz } = data;
      if (vod) setVods(replaceIfChanged(filterVodsForDisplay(ofCourses(vod, targetCourses))));
      if (assign) setAssigns(replaceIfChanged(filterItemsForDisplay(ofCourses(assign, targetCourses))));
      if (quiz) setQuizzes(replaceIfChanged(filterItemsForDisplay(ofCourses(quiz, targetCourses))));
    },
    []
  );

  // 저장된 데이터를 화면에 올린다 (캐시 사용·새로고침 중단 시 이전 상태 복원)
  const showStoredData = useCallback(
    (targetCourses: CourseBase[]) => {
      loadDataFromStorage<Vod[]>('vod', (vod) => showData(targetCourses, { vod }));
      loadDataFromStorage<Assign[]>('assign', (assign) => showData(targetCourses, { assign }));
      loadDataFromStorage<Quiz[]>('quiz', (quiz) => showData(targetCourses, { quiz }));
    },
    [showData]
  );

  // 다른 컨텍스트(다른 탭·패널)가 쓴 데이터와 새로고침 시각을 따라간다. 여기서는 저장소에 쓰지 않는다
  useEffect(() => {
    if (useMockData) return;
    const listener = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (refreshingRef.current) return;
      showData(coursesRef.current, {
        vod: changes.vod?.newValue as Vod[] | undefined,
        assign: changes.assign?.newValue as Assign[] | undefined,
        quiz: changes.quiz?.newValue as Quiz[] | undefined,
      });
      // 실패로 지워진 경우(newValue 없음)는 보이던 시각을 그대로 둔다
      const time = changes.lastRequestTime?.newValue as string | undefined;
      if (time) {
        const lastRequest = parseInt(time, 10);
        setRefreshTime(lastRequest);
        // 분 단위로 내려, 방금 이 컨텍스트가 쓴 시각이면 0 그대로라 다시 그리지 않는다
        setRemainingTime(Math.floor((Date.now() - lastRequest) / REFRESH_INTERVAL_MS));
      }
    };
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }, [useMockData, showData]);

  // 초기 로드는 과목 목록 state 가 반영되기 전에 시작되므로 대상 과목을 인자로 받는다.
  const refreshCourseData = useCallback(
    async (targetCourses: CourseBase[] = courses) => {
      if (useMockData) {
        await applyMock();
        setRefreshTime(Date.now());
        setRemainingTime(0);
        setIsPending(false);
        return;
      }

      // 추적 과목이 없으면(강의 목록이 없는 페이지 포함) 가져올 것이 없고, 아래 병합이 저장 데이터를 모두 지운다
      if (targetCourses.length === 0 || refreshingRef.current) return;
      refreshingRef.current = true;

      const { signal, dispose } = abortOnLeave();
      const record = startRefreshRecord('dashboard');
      try {
        setIsError(false);
        setIsPending(true);
        const fetchedAt = Date.now();

        const vods: Vod[] = [];
        const assigns: Assign[] = [];
        const quizzes: Quiz[] = [];
        const announcements: Announcement[] = [];
        const absenceReads: AbsenceRead[] = [];
        const seenVods = new Set<string>();
        const seenAssigns = new Set<string>();
        const seenQuizzes = new Set<string>();
        // 종류별로 실제로 읽은 과목. 읽기에 실패한 종류는 빈 값으로 오므로 교체하면 기존 데이터가 사라진다.
        // 대상이 아닌 과목도 빠지므로, 새로고침 중 addCourseData로 추가된 다른 과목 데이터가 보존된다
        const readIds: Record<ScrapeKind, Set<string>> = {
          vod: new Set(),
          assign: new Set(),
          quiz: new Set(),
          announcement: new Set(),
        };

        // 현재 상태의 퀴즈 데이터를 courseId별로 그룹핑 (마감된 퀴즈 캐시용)
        const cachedQuizMap = new Map<string, Quiz[]>();
        for (const q of quizzesRef.current) {
          const arr = cachedQuizMap.get(q.courseId) ?? [];
          arr.push(q);
          cachedQuizMap.set(q.courseId, arr);
        }

        await Promise.all(
          targetCourses.map(async (course) => {
            const scraped = await scrapeCourseData(
              course.courseId,
              cachedQuizMap.get(course.courseId),
              course.isCommunity,
              signal
            );
            record.add(course, scraped);
            for (const kind of Object.keys(readIds) as ScrapeKind[]) {
              if (!scraped.failed.includes(kind)) readIds[kind].add(course.courseId);
            }

            announcements.push(...withCourse(course, scraped.announcementArray));
            absenceReads.push({ ...scraped, courseId: course.courseId });
            deduplicateInto(
              vods,
              mergeVodWithAttendance(course, scraped.vodDataArray, scraped.vodAttendanceArray),
              seenVods,
              (v) => makeVodKey(v.courseId, v.url)
            );
            deduplicateInto(assigns, mergeDueDateItems(course, scraped.assignDataArray), seenAssigns, (a) =>
              makeItemKey(a.courseId, a.title, a.dueDate ?? '')
            );
            deduplicateInto(quizzes, mergeDueDateItems(course, scraped.quizDataArray), seenQuizzes, (q) =>
              makeItemKey(q.courseId, q.title, q.dueDate ?? '')
            );
          })
        );

        // Storage: 전체 데이터 저장 (강의 페이지 등에서 사용). 읽은 과목만 교체해 그사이 저장된 다른 과목은 지우지 않고,
        // 쓰는 시점에 추적하지 않는 과목(새로고침 도중 끈 과목·지난 학기)은 남기지 않는다
        const isTracked = (courseId: string) => coursesRef.current.some((c) => c.courseId === courseId);
        const merge = <T extends { courseId: string }>(stored: T[] | null, fresh: T[], read: Set<string>) => [
          ...(stored ?? []).filter((x) => !read.has(x.courseId) && isTracked(x.courseId)),
          ...fresh.filter((x) => isTracked(x.courseId)),
        ];
        loadDataFromStorage<Vod[]>('vod', (stored) => saveDataToStorage('vod', merge(stored, vods, readIds.vod)));
        loadDataFromStorage<Assign[]>('assign', (stored) =>
          saveDataToStorage('assign', merge(stored, assigns, readIds.assign))
        );
        loadDataFromStorage<Quiz[]>('quiz', (stored) =>
          saveDataToStorage('quiz', merge(stored, quizzes, readIds.quiz))
        );
        storeAnnouncements(announcements, readIds.announcement, isTracked);
        storeAbsences(absenceReads, isTracked);

        // State: 대시보드 표시용 날짜 필터링 적용. 새로고침 도중 끈 과목은 이미 state 에서 지워졌으므로 되살리지 않는다
        setVods((prev) => {
          const kept = prev.filter((v) => !readIds.vod.has(v.courseId));
          return [...kept, ...filterVodsForDisplay(vods.filter((v) => isTracked(v.courseId)))];
        });
        setAssigns((prev) => {
          const kept = prev.filter((a) => !readIds.assign.has(a.courseId));
          return [...kept, ...filterItemsForDisplay(assigns.filter((a) => isTracked(a.courseId)))];
        });
        setQuizzes((prev) => {
          const kept = prev.filter((q) => !readIds.quiz.has(q.courseId));
          return [...kept, ...filterItemsForDisplay(quizzes.filter((q) => isTracked(q.courseId)))];
        });

        setRefreshTime(fetchedAt);
        setRemainingTime(0);
        setLastRequestTime(fetchedAt);
        record.finish();
      } catch (error) {
        // 페이지 이동으로 중단: 아무것도 쓰지 않았으니 저장된 데이터로 되돌리고, 마지막 새로고침 시각도 그대로 둔다
        if (signal.aborted) {
          record.abort();
          showStoredData(targetCourses);
          return;
        }
        logger.course.error('강의 데이터 새로고침 실패:', error);
        record.fail(error);
        clearLastRequestTime();
        setIsError(true);
        // 새로고침 중에 무시한 다른 컨텍스트의 변경을 반영한다
        showStoredData(coursesRef.current);
      } finally {
        refreshingRef.current = false;
        dispose();
        setIsPending(false);
      }
    },
    [courses, applyMock, useMockData, showStoredData]
  );

  const addCourseData = useCallback(async (course: CourseBase) => {
    setPendingCourseIds((prev) => new Set(prev).add(course.courseId));
    const { signal, dispose } = abortOnLeave();
    const record = startRefreshRecord('courseAdded');
    try {
      const scraped = await scrapeCourseData(course.courseId, undefined, course.isCommunity, signal);
      record.add(course, scraped);

      const newVods = mergeVodWithAttendance(course, scraped.vodDataArray, scraped.vodAttendanceArray);
      const newAssigns = mergeDueDateItems(course, scraped.assignDataArray);
      const newQuizzes = mergeDueDateItems(course, scraped.quizDataArray);

      // Storage: 전체 데이터 저장
      loadDataFromStorage<Vod[]>('vod', (stored) => {
        const all = [...(stored ?? [])];
        const seen = new Set(all.map((v) => makeVodKey(v.courseId, v.url)));
        deduplicateInto(all, newVods, seen, (v) => makeVodKey(v.courseId, v.url));
        saveDataToStorage('vod', all);
      });
      loadDataFromStorage<Assign[]>('assign', (stored) => {
        const all = [...(stored ?? [])];
        const seen = new Set(all.map((a) => makeItemKey(a.courseId, a.title, a.dueDate ?? '')));
        deduplicateInto(all, newAssigns, seen, (a) => makeItemKey(a.courseId, a.title, a.dueDate ?? ''));
        saveDataToStorage('assign', all);
      });
      loadDataFromStorage<Quiz[]>('quiz', (stored) => {
        const all = [...(stored ?? [])];
        const seen = new Set(all.map((q) => makeItemKey(q.courseId, q.title, q.dueDate ?? '')));
        deduplicateInto(all, newQuizzes, seen, (q) => makeItemKey(q.courseId, q.title, q.dueDate ?? ''));
        saveDataToStorage('quiz', all);
      });
      // 다른 데이터는 저장분에 더하기만 하지만 공지는 교체하므로, 읽지 못했으면 건드리지 않는다
      if (!scraped.failed.includes('announcement')) {
        storeAnnouncements(withCourse(course, scraped.announcementArray), new Set([course.courseId]));
      }
      storeAbsences([{ ...scraped, courseId: course.courseId }]);

      // State: 대시보드 표시용 필터링된 데이터만
      const filteredNewVods = filterVodsForDisplay(newVods);
      const filteredNewAssigns = filterItemsForDisplay(newAssigns);
      const filteredNewQuizzes = filterItemsForDisplay(newQuizzes);

      setVods((prev) => {
        const seen = new Set(prev.map((v) => makeVodKey(v.courseId, v.url)));
        const merged = [...prev];
        deduplicateInto(merged, filteredNewVods, seen, (v) => makeVodKey(v.courseId, v.url));
        return merged;
      });

      setAssigns((prev) => {
        const seen = new Set(prev.map((a) => makeItemKey(a.courseId, a.title, a.dueDate ?? '')));
        const merged = [...prev];
        deduplicateInto(merged, filteredNewAssigns, seen, (a) => makeItemKey(a.courseId, a.title, a.dueDate ?? ''));
        return merged;
      });

      setQuizzes((prev) => {
        const seen = new Set(prev.map((q) => makeItemKey(q.courseId, q.title, q.dueDate ?? '')));
        const merged = [...prev];
        deduplicateInto(merged, filteredNewQuizzes, seen, (q) => makeItemKey(q.courseId, q.title, q.dueDate ?? ''));
        return merged;
      });

      // 추적 과목 0개로 시작하면 초기 로드가 건너뛰어지므로, 첫 추가가 그 역할(새로고침 시각 기록)을 대신한다.
      // 추적 과목이 이 과목뿐이라 방금 가져온 데이터가 곧 전체 최신 데이터다
      if (!initialLoadDone.current) {
        initialLoadDone.current = true;
        const fetchedAt = Date.now();
        setRefreshTime(fetchedAt);
        setRemainingTime(0);
        setLastRequestTime(fetchedAt);
      }
      record.finish();
    } catch (error) {
      if (signal.aborted) {
        record.abort();
      } else {
        logger.course.warn(`course:${course.courseId}`, '강의 추가 데이터 fetch 실패:', error);
        record.fail(error);
      }
    } finally {
      dispose();
      setPendingCourseIds((prev) => {
        const next = new Set(prev);
        next.delete(course.courseId);
        return next;
      });
    }
  }, []);

  const removeCourseData = useCallback((courseId: string) => {
    // Storage: 전체 데이터에서 해당 강의 제거
    loadDataFromStorage<Vod[]>('vod', (stored) => {
      if (stored)
        saveDataToStorage(
          'vod',
          stored.filter((v) => v.courseId !== courseId)
        );
    });
    loadDataFromStorage<Assign[]>('assign', (stored) => {
      if (stored)
        saveDataToStorage(
          'assign',
          stored.filter((a) => a.courseId !== courseId)
        );
    });
    loadDataFromStorage<Quiz[]>('quiz', (stored) => {
      if (stored)
        saveDataToStorage(
          'quiz',
          stored.filter((q) => q.courseId !== courseId)
        );
    });

    storeAnnouncements([], new Set([courseId]));
    storeAbsences([], (id) => id !== courseId);

    // State: 대시보드에서 제거
    setVods((prev) => prev.filter((v) => v.courseId !== courseId));
    setAssigns((prev) => prev.filter((a) => a.courseId !== courseId));
    setQuizzes((prev) => prev.filter((q) => q.courseId !== courseId));
  }, []);

  // 캐시 TTL 기반 자동 갱신 타이머
  useEffect(() => {
    // 캐시가 만료됐으면 바로 갱신을 시작하고, 아니면 한 주기 뒤에 경과 시간을 1 올린다.
    // effect 안에서 직접 상태를 바꾸지 않도록 두 경우 모두 타이머 콜백에서 처리한다.
    // 자동 새로고침을 끄면 경과 시간만 센다
    const expired = autoRefresh && remainingTime >= CACHE_TTL_MINUTES;
    let cancelled = false;
    const refreshUnlessFresh = async () => {
      const lastRequest = await getLastRequestTime();
      if (cancelled || refreshingRef.current) return;
      const elapsed = lastRequest ? Date.now() - lastRequest : null;
      if (lastRequest && elapsed !== null && elapsed < CACHE_TTL_MS) {
        // 다른 컨텍스트가 TTL 안에 새로고침했으면 조회하지 않고 저장 데이터를 보여 준다
        setRefreshTime(lastRequest);
        setRemainingTime(elapsed / REFRESH_INTERVAL_MS);
        showStoredData(coursesRef.current);
      } else {
        refreshCourseData();
      }
    };
    const timer = setTimeout(
      () => (expired ? refreshUnlessFresh() : setRemainingTime((prev) => prev + 1)),
      expired ? 0 : REFRESH_INTERVAL_MS
    );
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [remainingTime, refreshCourseData, autoRefresh, showStoredData]);

  // 탭이 다시 보일 때 캐시 만료 확인 후 즉시 갱신
  useEffect(() => {
    let cancelled = false;
    const handleVisibility = async () => {
      if (document.visibilityState !== 'visible') return;
      const lastRequest = await getLastRequestTime();
      if (cancelled || refreshingRef.current || !lastRequest) return;
      const elapsed = Date.now() - lastRequest;
      if (autoRefresh && elapsed >= CACHE_TTL_MS) {
        refreshCourseData();
      } else {
        setRefreshTime(lastRequest);
        setRemainingTime(elapsed / REFRESH_INTERVAL_MS);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [refreshCourseData, autoRefresh]);

  // 초기 로드: 캐시 확인 후 fetch 또는 캐시 사용 (최초 1회만 실행)
  // 과목 목록 초기화가 끝나는 시점(useGetCourses 의 onInitialized)에 호출된다.
  const loadInitialData = useCallback(
    async (initialCourses: CourseBase[]) => {
      if (initialCourses.length === 0) return;
      if (initialLoadDone.current) return;
      initialLoadDone.current = true;

      const enabled = await loadAutoRefresh();
      setAutoRefreshState(enabled);
      // 자동 새로고침이 꺼져 있어도 다른 페이지 배너의 새로고침 요청은 따른다
      const requested = sessionStorage.getItem(REFRESH_REQUEST_KEY) !== null;
      sessionStorage.removeItem(REFRESH_REQUEST_KEY);

      const lastRequest = await getLastRequestTime();
      const now = Date.now();

      if (lastRequest) {
        setRefreshTime(lastRequest);
      }

      if (requested || (enabled && (!lastRequest || now - lastRequest >= CACHE_TTL_MS))) {
        setIsPending(true);
        // 추적 과목 state 가 아직 커밋되지 않았을 수 있어, 새로고침 결과를 거르는 기준을 먼저 맞춘다
        coursesRef.current = initialCourses;
        // 새로 가져오는 동안 지난번 목록을 보여 준다
        showStoredData(initialCourses);
        refreshCourseData(initialCourses);
      } else {
        if (lastRequest) setRemainingTime((now - lastRequest) / REFRESH_INTERVAL_MS);
        showStoredData(initialCourses);
      }
    },
    [refreshCourseData, showStoredData]
  );

  return {
    vods,
    assigns,
    quizzes,
    isPending,
    remainingTime,
    refreshTime,
    isError,
    refreshCourseData,
    loadInitialData,
    addCourseData,
    removeCourseData,
    pendingCourseIds,
    autoRefresh,
    setAutoRefresh,
  };
}
