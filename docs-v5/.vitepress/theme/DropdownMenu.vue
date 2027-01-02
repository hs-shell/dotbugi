<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';

defineProps<{
  label: string;
  items: { text: string; href: string; lang?: string; current?: boolean }[];
}>();
defineEmits<{ select: [] }>();

const isOpen = ref(false);
const root = ref<HTMLElement>();
const button = ref<HTMLButtonElement>();

// Safari 는 클릭해도 버튼에 포커스를 주지 않아 focusout 만으로는 바깥 클릭에 닫히지 않는다
function closeOnOutside(target: EventTarget | null) {
  if (!root.value?.contains(target as Node)) isOpen.value = false;
}
const closeOnPointer = (event: Event) => closeOnOutside(event.target);

function closeOnEscape() {
  isOpen.value = false;
  button.value?.focus();
}

onMounted(() => document.addEventListener('pointerdown', closeOnPointer));
onUnmounted(() => document.removeEventListener('pointerdown', closeOnPointer));
</script>

<template>
  <div
    ref="root"
    class="v5-dropdown"
    @keydown.esc="closeOnEscape"
    @focusout="(event) => event.relatedTarget && closeOnOutside(event.relatedTarget)"
  >
    <button ref="button" type="button" :aria-label="label" :aria-expanded="isOpen" @click="isOpen = !isOpen">
      <slot />
    </button>
    <ul v-show="isOpen">
      <li v-for="item in items" :key="item.href">
        <!-- target 을 지정하면 VitePress 라우터가 가로채지 않고 페이지 전체를 새로 불러온다 -->
        <a
          :href="item.href"
          :lang="item.lang"
          :aria-current="item.current ? 'true' : undefined"
          target="_self"
          @click="$emit('select')"
        >
          {{ item.text }}
        </a>
      </li>
    </ul>
  </div>
</template>
