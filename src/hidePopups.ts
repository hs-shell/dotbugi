import { HIDE_POPUPS_KEY, toHidePopups } from '@/lib/hidePopupsSetting';

/**
 * LMS 첫 화면의 공지 팝업을 숨긴다. 팝업이 비치지 않게 다른 content script 보다 먼저(document_start) 실행한다.
 * '더 이상 보이지 않음'을 대신 누르면 쿠키로 30일 동안 숨겨져 설정을 꺼도 돌아오지 않으므로, 화면에서만 가린다
 */
const style = document.createElement('style');
style.textContent = '.notice_popup { display: none !important; }';

const apply = (value: unknown) => {
  if (toHidePopups(value)) document.documentElement.append(style);
  else style.remove();
};

chrome.storage.local.get([HIDE_POPUPS_KEY], (result) => apply(result?.[HIDE_POPUPS_KEY]));
chrome.storage.onChanged.addListener((changes) => {
  if (changes[HIDE_POPUPS_KEY]) apply(changes[HIDE_POPUPS_KEY].newValue);
});
