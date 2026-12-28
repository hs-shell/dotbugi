import React from 'react';
import { createRoot } from 'react-dom/client';

import { PAGE_RESET } from '@/lib/pageStyle';
import { createShadowRoot } from '@/popover/lib/createShadowRoot';

import SideHandle from './SideHandle';

/** 플레이어 등 기존 요소를 옮기지 않도록 body 끝에 따로 붙인다 */
export function mountSideHandle(styles: string) {
  // 팝업 창(강의 영상 창 등)에는 사이드 패널을 열 수 없다
  if (window.toolbar?.visible === false) return;

  const host = document.createElement('div');
  host.id = 'dotbugi-side-handle';
  // LMS 페이지 CSS 와 shadow.css 의 :host 배경이 번지지 않게 한다
  host.style.cssText = PAGE_RESET;
  document.body.append(host);

  createRoot(createShadowRoot(host, [styles], 'handle')).render(
    <React.StrictMode>
      <SideHandle />
    </React.StrictMode>
  );
}
