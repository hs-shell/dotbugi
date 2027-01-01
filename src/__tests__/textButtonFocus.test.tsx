import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import '@/i18n';
import KindTabs from '@/popover/dashboard/new/KindTabs';
import LoadStatus from '@/popover/dashboard/new/LoadStatus';
import Notices from '@/popover/dashboard/new/Notices';
import RefreshLine from '@/popover/dashboard/new/RefreshLine';
import UndoToast from '@/popover/dashboard/new/UndoToast';

const noop = () => {};

/** Buttons that show text. Icon buttons have only an aria-label */
function textButtons(node: ReactNode) {
  const root = document.createElement('div');
  root.innerHTML = renderToStaticMarkup(node);
  return [...root.querySelectorAll('button')].filter((button) => button.textContent);
}

// The focus ring is drawn inside the button, so it covers the text when there is no padding.
// dotbugi-text-button (shadow.css) replaces it with an underline
describe('focus mark of text-only buttons', () => {
  it.each<[string, number, ReactNode]>([
    ['task tabs', 4, <KindTabs active="all" counts={null} onSelect={noop} />],
    ['refresh page', 1, <LoadStatus isPending={false} />],
    ['cancel the first load', 1, <RefreshLine progress={{ done: 1, total: 2, course: 'A' }} onCancel={noop} />],
    ['undo hiding', 1, <UndoToast onUndo={noop} />],
    [
      'notice action',
      1,
      <Notices
        notifications={[{ id: '1', type: 'error', messageKey: 'calendar.syncFailed', retry: noop }]}
        onDismiss={noop}
      />,
    ],
  ])('%s', (_name, count, node) => {
    const buttons = textButtons(node);
    expect(buttons).toHaveLength(count);
    for (const button of buttons) expect(button.classList.contains('dotbugi-text-button')).toBe(true);
  });
});
