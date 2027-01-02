import { describe, expect, it } from 'vitest';

import {
  formatClock,
  formatDateTime,
  formatTimeOfDay,
  parseLength,
  playbackTimes,
  toHoursMinutes,
} from '@/lib/playTime';

describe('parseLength', () => {
  it('reads mm:ss and h:mm:ss, and treats other formats as 0', () => {
    expect(parseLength('38:05')).toBe(2285);
    expect(parseLength('1:02:03')).toBe(3723);
    expect(parseLength('')).toBe(0);
  });
});

describe('time formatting', () => {
  it('formats a position as m:ss', () => {
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(245.9)).toBe('4:05');
  });

  it('formats a moment with and without the date', () => {
    const moment = new Date(2026, 9, 14, 19, 5).getTime();
    expect(formatTimeOfDay(moment)).toBe('19:05');
    expect(formatDateTime(moment)).toBe('10/14 19:05');
  });

  it('rounds the time left up to whole minutes', () => {
    expect(toHoursMinutes(30)).toEqual({ hours: 0, minutes: 1 });
    expect(toHoursMinutes(124 * 60)).toEqual({ hours: 2, minutes: 4 });
  });
});

describe('playbackTimes', () => {
  const lengths = ['38:00', '55:00', '35:00'];

  it('counts the current video and the ones after it', () => {
    expect(playbackTimes(lengths, 1, 0, 0)).toEqual({ length: 3300, currentLeft: 3300, totalLeft: 5400 });
  });

  it('subtracts the position and prefers the length read from the video', () => {
    expect(playbackTimes(lengths, 0, 240, 2300)).toEqual({ length: 2300, currentLeft: 2060, totalLeft: 7460 });
  });

  it('never goes below zero', () => {
    expect(playbackTimes(lengths, 2, 9999, 0).totalLeft).toBe(0);
    expect(playbackTimes(lengths, 5, 0, 0)).toEqual({ length: 0, currentLeft: 0, totalLeft: 0 });
  });
});
