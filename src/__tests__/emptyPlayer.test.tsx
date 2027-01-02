import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';

import EmptyPlayer from '@/popover/player/new/EmptyPlayer';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

it('opens and folds the guide for a missing video', async () => {
  const container = document.createElement('div');
  const root = createRoot(container);
  await act(async () => root.render(<EmptyPlayer />));
  const button = container.querySelector('button')!;
  expect(container.querySelectorAll('li')).toHaveLength(0);
  expect(button.getAttribute('aria-expanded')).toBe('false');

  await act(async () => button.click());
  expect([...container.querySelectorAll('li')].map((li) => li.querySelector('p')!.textContent)).toEqual([
    '1. empty.course.title',
    '2. empty.hidden.title',
    '3. empty.undated.title',
  ]);
  expect(button.getAttribute('aria-expanded')).toBe('true');

  await act(async () => button.click());
  expect(container.querySelectorAll('li')).toHaveLength(0);
  await act(async () => root.unmount());
});
