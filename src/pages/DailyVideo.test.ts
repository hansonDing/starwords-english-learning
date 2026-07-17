import { describe, expect, test } from 'vitest';
import { DAILY_VIDEOS, getDailyVideoForDate } from '@/data/dailyVideos';

describe('DailyVideo helpers', () => {
  test('returns exactly one fixed daily video for a calendar day', () => {
    const sunday = new Date('2026-05-31T12:00:00');
    const monday = new Date('2026-06-01T12:00:00');

    expect(getDailyVideoForDate(sunday)).toBe(DAILY_VIDEOS[0]);
    expect(getDailyVideoForDate(monday)).toBe(DAILY_VIDEOS[1]);
  });
});
