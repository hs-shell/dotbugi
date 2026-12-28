import { beforeAll, describe, expect, it, vi } from 'vitest';
import { parseCoursesFromDOM } from '@dotbugi/lms-parser';

import { injectCourseToggles } from '@/lib/injectCourseToggles';
import { startPageDesign } from '@/lib/pageDesign';

vi.mock('@dotbugi/lms-parser', () => ({ parseCoursesFromDOM: vi.fn() }));

const store: Record<string, unknown> = {};

beforeAll(async () => {
  vi.stubGlobal('chrome', {
    runtime: {},
    storage: {
      local: {
        set: (items: Record<string, unknown>) => Object.assign(store, items),
        get: (keys: string[], cb: (r: Record<string, unknown>) => void) =>
          cb(Object.fromEntries(keys.filter((k) => k in store).map((k) => [k, store[k]]))),
      },
      onChanged: { addListener: () => {} },
    },
  });
  await startPageDesign();
});

describe('course tracking checkbox', () => {
  it('is a labelled checkbox that saves tracking when clicked, without bubbling to the course box', () => {
    vi.mocked(parseCoursesFromDOM).mockReturnValue([{ courseId: '1', courseTitle: '<b>A</b>', prof: '' }]);
    document.body.innerHTML = `<ul class="my-course-lists"><li><div class="course_box">
      <a class="course_link" href="https://learn.hansung.ac.kr/course/view.php?id=1"></a></div></li></ul>`;
    const boxClick = vi.fn();
    document.querySelector('.course_box')!.addEventListener('click', boxClick);
    injectCourseToggles();

    const input = document.querySelector<HTMLInputElement>('[data-dotbugi-toggle="1"] input')!;
    expect(input.type).toBe('checkbox');
    expect(input.getAttribute('aria-label')).toBe('courseToggle.aria{course:<b>A</b>}');
    expect(document.querySelector('b')).toBeNull();
    expect(input.checked).toBe(true);

    input.click();
    expect(input.checked).toBe(false);
    expect(store.trackedCourseIds).toEqual([]);

    document.querySelector<HTMLElement>('[data-dotbugi-toggle="1"]')!.click();
    expect(input.checked).toBe(true);
    expect(store.trackedCourseIds).toEqual(['1']);
    expect(boxClick).not.toHaveBeenCalled();
  });
});
