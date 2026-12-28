import { onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute } from 'vitepress';

/** 헤더의 펼침 메뉴: 바깥 클릭, Esc, 포커스 이탈, 페이지 이동에서 닫는다 */
export function useDisclosureMenu() {
  const open = ref(false);
  const root = ref<HTMLElement | null>(null);
  const trigger = ref<HTMLButtonElement | null>(null);
  const route = useRoute();

  const close = () => (open.value = false);
  const isOutside = (target: EventTarget | null) => !root.value?.contains(target as Node);

  const onPointerDown = (event: PointerEvent) => {
    if (isOutside(event.target)) close();
  };
  const onKeydown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !open.value) return;
    close();
    trigger.value?.focus();
  };
  const onFocusout = (event: FocusEvent) => {
    if (event.relatedTarget && isOutside(event.relatedTarget)) close();
  };

  watch(() => route.path, close);
  onMounted(() => {
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeydown);
  });
  onUnmounted(() => {
    document.removeEventListener('pointerdown', onPointerDown);
    document.removeEventListener('keydown', onKeydown);
  });

  return { open, root, trigger, onFocusout };
}
