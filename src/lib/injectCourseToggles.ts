import { createNewCourseToggle } from '@/lib/newCourseToggle';
import { isNewDesign, isPageDesignLoading, onPageDesignChange } from '@/lib/pageDesign';
import { loadDataFromStorage, saveDataToStorage } from '@/lib/storage';
import { parseCoursesFromDOM } from '@dotbugi/lms-parser';

const TOGGLE_ATTR = 'data-dotbugi-toggle';

export function injectCourseToggles() {
  const allCourses = parseCoursesFromDOM(document);
  if (allCourses.length === 0) return;

  // 커뮤니티 강좌 ID 저장 (강의 페이지 배지 주입 시 참조)
  const communityIds = allCourses.filter((c) => c.isCommunity).map((c) => c.courseId);
  saveDataToStorage('communityIds', communityIds);

  loadDataFromStorage<string[]>('trackedCourseIds', (savedIds) => {
    loadDataFromStorage<string[]>('knownCourseIds', (knownIds) => {
      const knownSet = new Set(knownIds ?? []);

      const currentCourseIds = new Set(allCourses.map((c) => c.courseId));

      let trackedIds: string[];
      let changed = false;
      if (savedIds) {
        // 현재 강의 목록에 없는 과목은 추적에서 제거
        const filtered = savedIds.filter((id) => currentCourseIds.has(id));
        // 새로 추가된 과목 자동 추가
        const newTrackableIds = allCourses
          .filter((c) => !knownSet.has(c.courseId) && !c.isCommunity)
          .map((c) => c.courseId);
        trackedIds = [...filtered, ...newTrackableIds];
        changed = filtered.length !== savedIds.length || newTrackableIds.length > 0;
      } else {
        trackedIds = allCourses.filter((c) => !c.isCommunity).map((c) => c.courseId);
        changed = true;
      }

      if (changed) {
        saveDataToStorage('trackedCourseIds', trackedIds);
      }

      // knownCourseIds 업데이트
      const updatedKnown = [...new Set([...knownSet, ...currentCourseIds])];
      saveDataToStorage('knownCourseIds', updatedKnown);

      const trackedSet = new Set(trackedIds);
      const listItems = document.querySelectorAll('.my-course-lists > li');

      listItems.forEach((li) => {
        if (li.querySelector(`[${TOGGLE_ATTR}]`)) return;

        const link = li.querySelector('a.course_link') as HTMLAnchorElement | null;
        if (!link) return;

        const courseId = new URL(link.href).searchParams.get('id');
        if (!courseId) return;

        const courseBox = li.querySelector('.course_box');
        if (courseBox) {
          (courseBox as HTMLElement).style.position = 'relative';
          const courseTitle = allCourses.find((c) => c.courseId === courseId)?.courseTitle ?? '';
          mountToggle(courseBox, courseId, courseTitle, trackedSet.has(courseId));
        }
      });
    });
  });
}

/** 지금 디자인의 토글을 붙이고, 디자인이 바뀌면 바꿔 끼운다 */
function mountToggle(courseBox: Element, courseId: string, courseTitle: string, initial: boolean) {
  let isTracked = initial;
  let element: HTMLElement | null = null;

  const toggle = (onSaved: (tracked: boolean) => void) =>
    handleToggle(courseId, (tracked) => {
      isTracked = tracked;
      onSaved(tracked);
    });

  const createClassic = () => {
    const btn = createToggleElement(isTracked);
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggle((tracked) => updateToggleVisual(btn, tracked));
    });
    return btn;
  };

  const paint = () => {
    if (isPageDesignLoading()) return;
    const next = isNewDesign()
      ? createNewCourseToggle(courseTitle, isTracked, () => toggle(() => {}))
      : createClassic();
    next.setAttribute(TOGGLE_ATTR, courseId);
    if (element) element.replaceWith(next);
    else courseBox.appendChild(next);
    element = next;
  };
  paint();
  onPageDesignChange(paint);
}

function createToggleElement(isTracked: boolean): HTMLElement {
  const btn = document.createElement('div');
  btn.style.cssText = `
    position: absolute;
    top: 8px;
    right: 8px;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    z-index: 10;
    transition: all 0.2s ease;
    background: ${isTracked ? '#3b82f6' : 'rgba(0, 0, 0, 0.4)'};
    border: 2px solid ${isTracked ? '#3b82f6' : 'rgba(255, 255, 255, 0.6)'};
    box-shadow: 0 2px 4px rgba(0,0,0,0.2);
  `;

  btn.innerHTML = getCheckSvg(isTracked);
  btn.title = isTracked ? 'Tracking' : 'Not tracking';
  return btn;
}

function getCheckSvg(isTracked: boolean): string {
  if (isTracked) {
    return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
  }
  return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.8)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>`;
}

function updateToggleVisual(toggle: HTMLElement, isTracked: boolean) {
  toggle.style.background = isTracked ? '#3b82f6' : 'rgba(0, 0, 0, 0.4)';
  toggle.style.borderColor = isTracked ? '#3b82f6' : 'rgba(255, 255, 255, 0.6)';
  toggle.innerHTML = getCheckSvg(isTracked);
  toggle.title = isTracked ? 'Tracking' : 'Not tracking';
}

function handleToggle(courseId: string, onSaved: (isTracked: boolean) => void) {
  loadDataFromStorage<string[]>('trackedCourseIds', (currentIds) => {
    if (!currentIds) return;

    const isCurrentlyTracked = currentIds.includes(courseId);
    let newIds: string[];

    if (isCurrentlyTracked) {
      newIds = currentIds.filter((id) => id !== courseId);
    } else {
      newIds = [...currentIds, courseId];
    }

    saveDataToStorage('trackedCourseIds', newIds);
    onSaved(!isCurrentlyTracked);
  });
}
