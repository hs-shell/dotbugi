import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import NewPlayerTrigger from '@/popover/player/new/NewPlayerTrigger';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, o?: { count: number }) => (o ? `${key}:${o.count}` : key) }),
}));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root;
let container: HTMLDivElement;

beforeEach(() => {
  container = document.createElement('div');
  root = createRoot(container);
});

afterEach(() => act(() => root.unmount()));

const render = async (isPlaying: boolean, count: number, percent = 0, isCompact = false, index = 0) => {
  await act(async () =>
    root.render(
      <NewPlayerTrigger isPlaying={isPlaying} count={count} index={index} percent={percent} isCompact={isCompact} />
    )
  );
  return container.querySelector('button')!;
};

describe('player menu button', () => {
  it('shows the lecture count before playing and position while playing', async () => {
    expect((await render(false, 3)).textContent).toBe('button.namebutton.count:3');
    const playing = await render(true, 3, 40);
    expect(playing.textContent).toBe('button.playing1/3');
  });

  it('fills by the progress through the whole list', async () => {
    const fill = async (index: number, percent: number) =>
      (await render(true, 4, percent, false, index)).style.getPropertyValue('--plaid-fill');
    expect(await fill(0, 0)).toContain(' 0%');
    expect(await fill(2, 0)).toContain(' 50%');
    expect(await fill(2, 40)).toContain(' 60%');
    expect(await fill(3, 100)).toContain(' 100%');
  });

  it('turns green when there is nothing to watch', async () => {
    expect((await render(false, 0)).style.getPropertyValue('--plaid-fill')).toContain('31,92,54');
    expect((await render(false, 3)).style.getPropertyValue('--plaid-fill')).toBe('');
  });

  it('shortens the label when collapsed', async () => {
    expect((await render(false, 3, 0, true)).textContent).toBe('button.shortIdlebutton.count:3');
  });
});
