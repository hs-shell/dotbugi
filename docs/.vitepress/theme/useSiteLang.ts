import { computed } from 'vue';
import { useData, withBase } from 'vitepress';

import { localizedPath, resolveLang } from './paths';

export function useSiteLang() {
  const { lang } = useData();
  const siteLang = computed(() => resolveLang(lang.value));
  const pageLink = (path: string) => withBase(localizedPath(siteLang.value, path));
  return { siteLang, pageLink };
}
