import { computed } from 'vue';

import { useSiteLang } from '../useSiteLang';
import { drawingMessages } from './drawingMessages';

export function useDrawingMessages() {
  const { siteLang } = useSiteLang();
  return computed(() => drawingMessages[siteLang.value]);
}
