import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { ABSENCE_BUTTON_ATTR, ABSENCE_COUNT_ATTR, injectAbsenceButton } from '@/lib/absenceButton';
import { startPageDesign } from '@/lib/pageDesign';
import { stubChromeStorage } from './renderHook';

const store: Record<string, unknown> = {};
const set = (items: Record<string, unknown>) => chrome.storage.local.set(items);

const course = (id: number) =>
  `<li class="course_label_ec"><div class="course_box">
    <a class="course_link" href="https://learn.hansung.ac.kr/course/view.php?id=${id}">
      <div class="course-name"><div class="course-title"><h3>Course ${id}</h3><p class="prof">P</p></div></div>
    </a></div></li>`;
const courseList = (ids: number[]) => `<ul class="my-course-lists coursemos-layout-0">${ids.map(course).join('')}</ul>`;
const dropdown = `<div class="dropdown dropdown-ajax my-course-layout">
  <button id="mycourse-type" class="btn dropdown-toggle">All</button><ul class="dropdown-menu"></ul></div>`;
const mainPage = (withDropdown = true) =>
  `<div id="header-popover">${courseList([1, 2])}</div>
  <div class="progress_courses"><div class="course_semester">${withDropdown ? dropdown : ''}</div>
    <div class="course_lists">${courseList([1, 2, 3])}</div></div>`;

const host = () => document.querySelector(`[${ABSENCE_BUTTON_ATTR}]`);
const root = () => host()!.shadowRoot!;
const button = () => root().querySelector('button')!;
const none = () => root().querySelector('.none')!.textContent;
const labels = () =>
  Array.from(document.querySelectorAll(`.course_lists [${ABSENCE_COUNT_ATTR}]`)).map((label) => [
    label.closest('h3')!.firstChild!.textContent,
    label.shadowRoot!.querySelector('span')!.textContent,
  ]);
/** 화면에 있는 글자·속성 전부 (shadow 안 포함) */
const everything = () =>
  document.body.innerHTML +
  Array.from(document.querySelectorAll('*'))
    .map((el) => el.shadowRoot?.innerHTML ?? '')
    .join('');

beforeAll(async () => {
  vi.stubGlobal('chrome', stubChromeStorage(store, { emitOnSet: true }).chromeStub);
  await startPageDesign();
});

beforeEach(() => {
  Object.keys(store).forEach((key) => delete store[key]);
  set({ design: 'new' });
  document.body.innerHTML = mainPage();
});

describe('absence button', () => {
  it('is not shown without data for a listed course', () => {
    store.absences = { '99': 2 };
    injectAbsenceButton();
    expect(host()).toBeNull();
  });

  it('sits beside the course menu button, or before the course list without it', () => {
    store.absences = { '1': 0 };
    injectAbsenceButton();
    expect(document.querySelector('#mycourse-type')!.nextElementSibling).toBe(host());

    document.body.innerHTML = mainPage(false);
    injectAbsenceButton();
    expect(document.querySelector('.course_lists')!.previousElementSibling).toBe(host());
  });

  it('reveals nothing before it is pressed', () => {
    store.absences = { '1': 0, '2': 0 };
    injectAbsenceButton();
    const withoutAbsences = everything();

    document.body.innerHTML = mainPage();
    store.absences = { '1': 7, '2': 0 };
    injectAbsenceButton();

    expect(everything()).toBe(withoutAbsences);
    expect(button().textContent).toBe('absences.show');
    expect(button().getAttribute('aria-pressed')).toBe('false');
    expect(button().hasAttribute('title') || button().hasAttribute('aria-label')).toBe(false);
  });

  it('shows the counts of 1 or more next to the course names, and hides them again', () => {
    store.absences = { '1': 3, '2': 0 };
    injectAbsenceButton();
    const hidden = everything();

    button().click();
    expect(button().textContent).toBe('absences.hide');
    expect(button().getAttribute('aria-pressed')).toBe('true');
    expect(labels()).toEqual([['Course 1', 'absences.count{count:3}']]);
    expect(none()).toBe('');
    expect(document.querySelector(`#header-popover [${ABSENCE_COUNT_ATTR}]`)).toBeNull();

    button().click();
    expect(everything()).toBe(hidden);
  });

  it('says there are none when every known count is 0', () => {
    store.absences = { '1': 0 };
    injectAbsenceButton();

    button().click();
    expect(none()).toBe('absences.none');
    expect(labels()).toEqual([]);

    button().click();
    expect(none()).toBe('');
  });

  it('appears with the first data, updates an open view and starts hidden again after data is gone', () => {
    injectAbsenceButton();
    expect(host()).toBeNull();

    set({ absences: { '1': 1 } });
    button().click();
    set({ absences: { '1': 2, '3': 4 } });
    expect(labels()).toEqual([
      ['Course 1', 'absences.count{count:2}'],
      ['Course 3', 'absences.count{count:4}'],
    ]);

    set({ absences: {} });
    expect(host()).toBeNull();
    expect(labels()).toEqual([]);

    set({ absences: { '1': 2 } });
    expect(button().getAttribute('aria-pressed')).toBe('false');
    expect(labels()).toEqual([]);
  });

  it('is hidden again when the page is left', () => {
    store.absences = { '1': 3 };
    injectAbsenceButton();
    button().click();

    window.dispatchEvent(new Event('pagehide'));

    expect(button().getAttribute('aria-pressed')).toBe('false');
    expect(labels()).toEqual([]);
  });

  it('keeps clicks on the button away from LMS handlers, and lets a count open the course', () => {
    store.absences = { '1': 3 };
    injectAbsenceButton();
    const menuClick = vi.fn();
    const courseClick = vi.fn((e: Event) => e.preventDefault());
    document.querySelector('.course_semester')!.addEventListener('click', menuClick);
    document.querySelector('.course_lists a.course_link')!.addEventListener('click', courseClick);

    button().click();
    expect(menuClick).not.toHaveBeenCalled();

    document.querySelector<HTMLElement>(`.course_lists [${ABSENCE_COUNT_ATTR}]`)!.click();
    expect(courseClick).toHaveBeenCalledTimes(1);
  });

  it('switches its look with the design', () => {
    store.absences = { '1': 3 };
    injectAbsenceButton();
    const css = () => root().querySelector('style')!.textContent!;

    expect(css()).toContain('height:21px');
    set({ design: 'classic' });
    expect(css()).toContain('border-radius:6px');

    button().click();
    expect(labels()).toEqual([['Course 1', 'absences.count{count:3}']]);
    const tagCss = () =>
      document.querySelector(`[${ABSENCE_COUNT_ATTR}]`)!.shadowRoot!.querySelector('style')!.textContent!;
    expect(tagCss()).toContain('border-radius:9999px');
    set({ design: 'new' });
    expect(tagCss()).toContain('background:#e6e0d8');
  });
});
