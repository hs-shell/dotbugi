import React from 'react';
import { createRoot } from 'react-dom/client';

import '@/i18n';
import { startFonts } from '@/lib/fonts';
import { TooltipProvider } from '@/components/ui/tooltip';
import { createShadowRoot } from '@/popover/lib/createShadowRoot';
import { ShadowRootContext } from '@/popover/lib/ShadowRootContext';
import styles from '@/styles/shadow.css?inline';

import { connectPanel } from './connectPanel';
import SidePanelApp from './SidePanelApp';

connectPanel();
startFonts();

// shadow.css 가 :host 를 기준으로 하므로 content script 처럼 shadow root 에 그린다
const shadowRoot = createShadowRoot(document.getElementById('root')!, [styles], 'sidepanel');

createRoot(shadowRoot).render(
  <ShadowRootContext.Provider value={shadowRoot}>
    <React.StrictMode>
      <TooltipProvider>
        <SidePanelApp />
      </TooltipProvider>
    </React.StrictMode>
  </ShadowRootContext.Provider>
);
