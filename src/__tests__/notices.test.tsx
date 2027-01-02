import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';

import type { Notification } from '@/popover/dashboard/components/NotificationBubble';
import Notices from '@/popover/dashboard/new/Notices';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'ko' } }),
}));

async function renderNotice(notification: Omit<Notification, 'id'>) {
  const onDismiss = vi.fn();
  const container = document.createElement('div');
  const root = createRoot(container);
  await act(async () => root.render(<Notices notifications={[{ id: 'n1', ...notification }]} onDismiss={onDismiss} />));
  const close = container.querySelector<HTMLButtonElement>('[aria-label="close"]');
  return { close, onDismiss };
}

describe('closing a notice in the new design', () => {
  it('lets a failed refresh be closed without retrying', async () => {
    const retry = vi.fn();
    const { close, onDismiss } = await renderNotice({
      type: 'error',
      messageKey: 'autoRefresh.banner.error',
      autoDismiss: true,
      retry,
    });
    close?.click();
    expect(onDismiss).toHaveBeenCalledWith('n1');
    expect(retry).not.toHaveBeenCalled();
  });

  it('keeps an expired calendar login without a close button', async () => {
    const { close } = await renderNotice({
      type: 'warning',
      messageKey: 'calendar.tokenExpired',
      action: { labelKey: 'calendar.tokenExpiredAction', onClick: () => {} },
    });
    expect(close).toBeNull();
  });

  it('has no close button on a notice that leaves by itself', async () => {
    const { close } = await renderNotice({ type: 'success', messageKey: 'refreshSuccess', autoDismiss: true });
    expect(close).toBeNull();
  });
});
