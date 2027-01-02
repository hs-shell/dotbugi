import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

/** 사이드 패널에서 바꾼 언어를 LMS 화면이, 반대로 LMS 화면의 것을 패널이 따라간다 */
export function useStoredLanguage() {
  const { i18n } = useTranslation();

  useEffect(() => {
    const listener = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      const next = changes.language?.newValue as string | undefined;
      if (next && next !== i18n.language) i18n.changeLanguage(next);
    };
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }, [i18n]);
}
