import { describe, expect, it } from 'vitest';

import { videoWidthFor } from '@/lib/playerSize';

describe('video width while resizing the player', () => {
  // playerSizeStyle 의 목록 폭과 같은 식
  const listWidth = (video: number) => Math.min(300, Math.max(170, video / 2));

  it.each([620, 700, 900, 1200])('makes the window %ipx wide with the list open', (width) => {
    const video = videoWidthFor(width, true);
    expect(Math.abs(video + listWidth(video) - width)).toBeLessThanOrEqual(1);
  });

  it('leaves only the rail beside the video when folded', () => {
    expect(videoWidthFor(900, false)).toBe(840);
  });

  it('keeps room for the controls', () => {
    expect(videoWidthFor(100, true)).toBe(400);
    expect(videoWidthFor(100, false)).toBe(400);
  });
});
