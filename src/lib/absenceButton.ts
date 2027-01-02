import i18n from '@/i18n';
import { ABSENCES_KEY, type Absences } from '@/lib/absences';
import { isNewDesign, onPageDesignChange } from '@/lib/pageDesign';
import { loadDataFromStorage } from '@/lib/storage';

import { ABSENCE_COUNT_STYLE, ABSENCE_STYLE, NEW_ABSENCE_COUNT_STYLE, NEW_ABSENCE_STYLE } from './absenceButtonStyle';

export const ABSENCE_BUTTON_ATTR = 'data-dotbugi-absence-button';
export const ABSENCE_COUNT_ATTR = 'data-dotbugi-absence-count';

const t = (key: string, options?: Record<string, number>) => i18n.t(`absences.${key}`, { ns: 'common', ...options });

// LMS 드롭다운 안에 있어 클릭이 LMS 핸들러로 번지지 않게 막는다
const swallow = (e: Event) => {
  e.preventDefault();
  e.stopPropagation();
};

function createCountLabel(text: string): HTMLElement {
  const host = document.createElement('span');
  host.setAttribute(ABSENCE_COUNT_ATTR, '');
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>${isNewDesign() ? NEW_ABSENCE_COUNT_STYLE : ABSENCE_COUNT_STYLE}</style><span></span>`;
  (root.querySelector('span') as HTMLSpanElement).textContent = text;
  return host;
}

/**
 * LMS 메인의 강좌 목록에 출석 보기 버튼을 붙인다.
 * 남이 화면을 볼 수 있어, 누르기 전에는 결석이 있는지 드러나는 것을 아무것도 그리지 않고 눌림 상태도 저장하지 않는다
 */
export function injectAbsenceButton(): void {
  // 페이지 머리의 팝오버에도 .my-course-lists 가 있어 본문 목록 안에서만 찾는다
  const list = document.querySelector('.progress_courses .course_lists') ?? document.querySelector('.course_lists');
  if (!list) return;
  // 드롭다운 상자는 한 줄을 다 차지할 수 있어, 같은 줄에 놓이도록 버튼 바로 뒤에 둔다
  const menuButton = document.querySelector('.progress_courses #mycourse-type');

  const host = document.createElement('span');
  host.setAttribute(ABSENCE_BUTTON_ATTR, '');
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style></style><button type="button"></button><span class="none" role="status"></span>`;
  const style = root.querySelector('style') as HTMLStyleElement;
  const button = root.querySelector('button') as HTMLButtonElement;
  const none = root.querySelector('.none') as HTMLSpanElement;

  let absences: Absences = {};
  let pressed = false;

  const render = () => {
    list.querySelectorAll(`[${ABSENCE_COUNT_ATTR}]`).forEach((label) => label.remove());
    const known = Array.from(list.querySelectorAll('ul.my-course-lists > li')).flatMap((item) => {
      const link = item.querySelector<HTMLAnchorElement>('a.course_link');
      const count = absences[(link && new URL(link.href).searchParams.get('id')) ?? ''];
      return count === undefined ? [] : [{ heading: item.querySelector('.course-title h3'), count }];
    });
    if (!known.length) {
      // 데이터가 다시 생겨도 눌린 채로 나타나지 않게 한다
      pressed = false;
      host.remove();
      return;
    }
    if (!host.isConnected) {
      if (menuButton) menuButton.after(host);
      else list.before(host);
    }

    button.textContent = t(pressed ? 'hide' : 'show');
    button.setAttribute('aria-pressed', String(pressed));
    const absent = pressed ? known.filter(({ count }) => count > 0) : [];
    none.textContent = pressed && !absent.length ? t('none') : '';
    absent.forEach(({ heading, count }) => heading?.append(createCountLabel(t('count', { count }))));
  };

  button.addEventListener('click', (e) => {
    swallow(e);
    pressed = !pressed;
    render();
  });
  // 뒤로 가기로 화면이 그대로 복원돼도(bfcache) 가린 상태로 시작한다
  window.addEventListener('pagehide', () => {
    pressed = false;
    render();
  });

  const applyStyle = () => {
    style.textContent = isNewDesign() ? NEW_ABSENCE_STYLE : ABSENCE_STYLE;
    render();
  };
  applyStyle();
  onPageDesignChange(applyStyle);
  i18n.on('languageChanged', render);

  chrome.storage.onChanged.addListener((changes) => {
    if (!changes[ABSENCES_KEY]) return;
    absences = (changes[ABSENCES_KEY].newValue as Absences | undefined) ?? {};
    render();
  });
  loadDataFromStorage<Absences>(ABSENCES_KEY, (stored) => {
    absences = stored ?? {};
    render();
  });
}
