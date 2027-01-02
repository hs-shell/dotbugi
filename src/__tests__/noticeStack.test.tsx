import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it } from 'vitest';

import '@/i18n';
import type { Notification } from '@/popover/dashboard/components/NotificationBubble';
import Notices from '@/popover/dashboard/new/Notices';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

it('keeps the stack width and the notice element when the sync ends, and opens the second one from zero height', async () => {
  const container = document.createElement('div');
  const root = createRoot(container);
  const show = (...notifications: Notification[]) =>
    act(async () => root.render(<Notices notifications={notifications} onDismiss={() => {}} />));

  await show({ id: '1', type: 'loading', messageKey: 'calendar.syncing' });
  const stack = container.firstElementChild!;
  const notice = container.querySelector('[role=status]');
  expect(stack.className).toBe('w-[350px]');

  await show(
    { id: '1', type: 'success', messageKey: 'calendar.syncNoNew' },
    { id: '2', type: 'warning', messageKey: 'calendar.undatedSkipped', messageParams: { count: 2 } }
  );
  expect(container.firstElementChild!.className).toBe('w-[350px]');
  const [first, second] = container.querySelectorAll('[role=status]');
  expect(first).toBe(notice);
  const slot = second.parentElement!.parentElement!;
  expect(slot.style.opacity).not.toBe('1');
  await act(async () => root.unmount());
});
