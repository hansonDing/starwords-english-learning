import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, test } from 'vitest';
import { useAuth } from './useAuth';

describe('useAuth', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('keeps multiple hook consumers in sync after registration', () => {
    const first = renderHook(() => useAuth());
    const second = renderHook(() => useAuth());

    act(() => {
      first.result.current.register('child', 'Star Child', 'secret');
    });

    expect(first.result.current.isLoggedIn).toBe(true);
    expect(second.result.current.isLoggedIn).toBe(true);
    expect(second.result.current.user?.username).toBe('child');
  });

  test('keeps multiple hook consumers in sync after logout', () => {
    const first = renderHook(() => useAuth());
    const second = renderHook(() => useAuth());

    act(() => {
      first.result.current.register('child', 'Star Child', 'secret');
    });

    act(() => {
      second.result.current.logout();
    });

    expect(first.result.current.isLoggedIn).toBe(false);
    expect(second.result.current.isLoggedIn).toBe(false);
  });
});
