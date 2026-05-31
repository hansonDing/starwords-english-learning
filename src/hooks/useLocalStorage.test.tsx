import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, test } from 'vitest';
import { useLocalStorage } from './useLocalStorage';

describe('useLocalStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('keeps multiple hook consumers in sync after marking a word learned', () => {
    const first = renderHook(() => useLocalStorage());
    const second = renderHook(() => useLocalStorage());

    act(() => {
      first.result.current.markWordLearned('w1-1', 88);
    });

    expect(first.result.current.getWordProgress('w1-1')?.score).toBe(88);
    expect(second.result.current.getWordProgress('w1-1')?.score).toBe(88);
    expect(second.result.current.progress.streakDays).toBe(1);
  });
});
