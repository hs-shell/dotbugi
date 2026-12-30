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

const render = async (isPlaying: boolean, count: number, percent = 0, isCompact = false) => {
  await act(async () =>
    root.render(
      <NewPlayerTrigger isPlaying={isPlaying} count={count} index={0} percent={percent} isCompact={isCompact} />
    )
  );
  return container.querySelector('button')!;
};

describe('player menu button', () => {
  it('shows the lecture count before playing and position with fill while playing', async () => {
    expect((await render(false, 3)).textContent).toBe('button.namebutton.count:3');
    const playing = await render(true, 3, 40);
    expect(playing.textContent).toBe('button.playing1/3');
    expect(playing.style.getPropertyValue('--plaid-fill')).toContain('40%');
  });

  it('drops the plaid when there is nothing to watch, and shortens the label when collapsed', async () => {
    expect((await render(false, 0)).className).not.toContain('dotbugi-plaid-row');
    expect((await render(false, 3, 0, true)).textContent).toBe('button.shortIdlebutton.count:3');
  });
});
