import i18n from '@/i18n';
import { ensurePageStyle, PAGE_RESET } from '@/lib/pageStyle';

const t = (key: string, options?: Record<string, unknown>) =>
  i18n.t(`courseToggle.${key}`, { ns: 'dashboard', ...options });

const CHECK_IMAGE = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7.5'/%3E%3C/svg%3E")`;

const boxStyle = (checked: boolean) => `${PAGE_RESET}
  appearance:none;display:block;width:20px;height:20px;cursor:pointer;
  border:1px solid ${checked ? '#7b2f31' : '#857c73'};
  background:${checked ? `#7b2f31 ${CHECK_IMAGE} center / 14px 14px no-repeat` : '#ffffff'};`;

/** 강좌 추적 체크박스 (새 디자인). onToggle 이 저장한 결과는 다시 그려 반영한다 */
export function createNewCourseToggle(courseTitle: string, checked: boolean, onToggle: () => void): HTMLElement {
  ensurePageStyle();
  const label = document.createElement('label');
  label.style.cssText = `${PAGE_RESET}
    position:absolute;right:24px;top:50%;transform:translateY(-50%);z-index:10;
    display:flex;align-items:center;gap:8px;padding:4px;background:#ffffff;cursor:pointer;`;

  const text = document.createElement('span');
  text.textContent = t('show');
  text.style.cssText = `${PAGE_RESET}font-size:13px;line-height:1.4;color:#26211c;cursor:pointer;`;

  const input = document.createElement('input');
  input.type = 'checkbox';
  input.checked = checked;
  input.setAttribute('aria-label', t('aria', { course: courseTitle }));
  input.setAttribute('data-dotbugi-focus', '');
  input.style.cssText = boxStyle(checked);
  input.addEventListener('change', () => {
    input.style.cssText = boxStyle(input.checked);
    onToggle();
  });

  // 강좌 상자의 클릭 처리로 번지지 않게 막는다. preventDefault 는 체크를 되돌리므로 쓰지 않는다
  label.addEventListener('click', (e) => e.stopPropagation());
  label.append(text, input);
  return label;
}
