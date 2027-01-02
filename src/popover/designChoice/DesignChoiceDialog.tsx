import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { useDesignChoicePending } from '@/hooks/useDesignChoicePending';
import type { LanguageCode } from '@/i18n';
import { clearDesignChoicePending } from '@/lib/designChoice';
import { saveDesign, type Design } from '@/lib/designSetting';
import { saveHidePopups } from '@/lib/hidePopupsSetting';

import { DESIGN_PREVIEWS } from './designPreviews';

const CHANGELOG_PATH = 'updates/changelog';
const DOCS_URL = 'https://hs-shell.github.io/dotboogi/';
const DOCS_LANG_PATHS: Record<string, string> = { en: 'en/', ja: 'ja/', zh: 'zh/' };

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7b2f31]';
const BUTTON = `box-border h-[48px] w-full cursor-pointer border border-solid pt-px text-[15px] font-bold ${FOCUS}`;

const OPTIONS: { design: Design; name: string; alt: string; style: string }[] = [
  {
    design: 'classic',
    name: 'settings.classicDesign',
    alt: 'designChoice.classicPreview',
    style: 'border-[#26211c] bg-white text-[#26211c]',
  },
  {
    design: 'new',
    name: 'settings.newDesign',
    alt: 'designChoice.newPreview',
    style: 'border-[#7b2f31] bg-[#7b2f31] text-white',
  },
];

const POPUP_ANSWERS = [
  { hide: false, name: 'designChoice.popupsKeep', style: OPTIONS[0].style },
  { hide: true, name: 'designChoice.popupsHide', style: OPTIONS[1].style },
];

/**
 * 업데이트한 사용자에게 한 번만 디자인을 묻는다. 고르기 전에는 닫히지 않는다.
 * 대시보드 호스트는 z-index 쌓임 맥락 안이라 LMS 상단바를 덮지 못해, top layer 에 뜨는 <dialog> 를 쓴다
 */
export default function DesignChoiceDialog() {
  const { t, i18n } = useTranslation('dashboard');
  const [isPending, close] = useDesignChoicePending();
  const dialogRef = useRef<HTMLDialogElement>(null);
  // 팝업 숨기기 설정은 새 디자인에만 있어, 새 디자인을 고른 사람에게만 이어서 묻는다
  const [isAskingPopups, setIsAskingPopups] = useState(false);

  useEffect(() => {
    if (!isPending) return;
    const dialog = dialogRef.current!;
    dialog.showModal();
    // 버튼에 포커스가 가면 무심코 누른 Enter 가 선택이 된다
    dialog.focus();
    // Chrome 은 Escape keydown 을 막아야 모달을 닫지 않는다. 포커스가 어디 있든 잡도록 문서에서 듣는다
    const blockEscape = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') e.preventDefault();
    };
    document.addEventListener('keydown', blockEscape, true);
    return () => document.removeEventListener('keydown', blockEscape, true);
  }, [isPending]);

  // 누른 버튼이 사라지므로 대화상자로 포커스를 옮긴다. 화면 낭독기는 바뀐 제목과 설명을 읽고, Enter 가 답이 되지 않는다
  useEffect(() => {
    if (isAskingPopups) dialogRef.current?.focus();
  }, [isAskingPopups]);

  if (!isPending) return null;

  const finish = (design: Design) => {
    saveDesign(design);
    clearDesignChoicePending();
    close();
  };

  // 새 디자인은 다음 질문에 답해야 저장한다. 그 전에 탭을 닫으면 처음부터 다시 묻는다
  const choose = (design: Design) => (design === 'new' ? setIsAskingPopups(true) : finish(design));

  const answerPopups = (hide: boolean) => {
    saveHidePopups(hide);
    finish('new');
  };

  // 모달이어도 끝에서 Tab 을 누르면 주소창으로 나가므로 처음과 끝을 잇는다
  const wrapFocus = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key !== 'Tab') return;
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>('button, a[href]')];
    const active = (e.currentTarget.getRootNode() as Document | ShadowRoot).activeElement;
    const [from, to] = e.shiftKey ? [items[0], items.at(-1)!] : [items.at(-1)!, items[0]];
    if (active !== from && !(e.shiftKey && active === e.currentTarget)) return;
    e.preventDefault();
    to.focus();
  };

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      aria-modal="true"
      aria-label={isAskingPopups ? undefined : t('designChoice.label')}
      aria-labelledby={isAskingPopups ? 'popups-title' : undefined}
      aria-describedby={isAskingPopups ? 'popups-description' : undefined}
      onKeyDown={wrapFocus}
      // Escape 를 두 번 눌러도 닫히지 않게 한다. React 18 타입에 없는 속성이라 펼쳐 넣는다
      {...{ closedby: 'none' }}
      className={`m-auto box-border max-h-[calc(100vh-32px)] ${isAskingPopups ? 'w-[500px]' : 'w-[660px]'} max-w-[calc(100vw-32px)] overflow-auto border-0 bg-white px-[32px] pb-[24px] pt-[30px] text-left text-[14px] leading-[1.4] tracking-normal text-[#26211c] shadow-[0_16px_48px_rgba(0,0,0,0.4)] outline-none [color-scheme:light] backdrop:bg-[rgba(20,17,14,0.6)] ${
        i18n.language === 'ko' ? '[word-break:keep-all]' : ''
      }`}
    >
      {isAskingPopups ? (
        <>
          <h2 id="popups-title" className="m-0 text-[24px] font-bold leading-[1.3]">
            {t('designChoice.popupsTitle')}
          </h2>
          <div id="popups-description" className="mb-[20px] mt-[6px] text-[15px] text-[#625a52]">
            <p className="m-0">{t('designChoice.popupsDescription')}</p>
            <p className="m-0">{t('designChoice.popupsNote')}</p>
          </div>
          <div className="flex gap-[20px]">
            {POPUP_ANSWERS.map(({ hide, name, style }) => (
              <button
                key={name}
                type="button"
                onClick={() => answerPopups(hide)}
                className={`${BUTTON} min-w-0 flex-1 ${style}`}
              >
                {t(name)}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <h2 className="m-0 text-[24px] font-bold leading-[1.3]">{t('designChoice.title')}</h2>
          <p className="mb-[20px] mt-[6px] text-[15px] text-[#625a52]">{t('designChoice.description')}</p>
          <div className="flex gap-[20px]">
            {OPTIONS.map(({ design, name, alt, style }) => (
              <div key={design} className="min-w-0 flex-1">
                <div className="box-border h-[300px] overflow-hidden bg-[#efe9e0] pt-[20px]">
                  <img
                    src={DESIGN_PREVIEWS[i18n.language as LanguageCode][design]}
                    alt={t(alt)}
                    className="mx-auto block w-[238px] max-w-full rounded-t-[11px] shadow-[0_4px_16px_rgba(38,33,28,0.22)]"
                  />
                </div>
                <button type="button" onClick={() => choose(design)} className={`mt-[12px] ${BUTTON} ${style}`}>
                  {t(name)}
                </button>
              </div>
            ))}
          </div>
          <a
            href={`${DOCS_URL}${DOCS_LANG_PATHS[i18n.language] ?? ''}${CHANGELOG_PATH}`}
            target="_blank"
            rel="noopener noreferrer"
            className={`ml-auto mt-[8px] flex min-h-[44px] w-fit items-center text-[15px] font-normal text-[#26211c] underline underline-offset-4 ${FOCUS}`}
          >
            {t('designChoice.changes')}
          </a>
        </>
      )}
    </dialog>
  );
}
