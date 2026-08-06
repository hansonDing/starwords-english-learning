import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, test } from 'vitest';
import { useSpeech } from './useSpeech';

/* 模拟符合 HTML 规范的 Audio：load() 会把 playbackRate 重置为 defaultPlaybackRate。
   这正是曾导致语速调节失效的浏览器行为。 */
class SpecCompliantAudioMock {
  static instances: SpecCompliantAudioMock[] = [];

  src: string;
  defaultPlaybackRate = 1;
  playbackRate = 1;
  onloadeddata: (() => void) | null = null;
  onplay: (() => void) | null = null;
  onended: (() => void) | null = null;
  onerror: ((e: unknown) => void) | null = null;

  constructor(src: string) {
    this.src = src;
    SpecCompliantAudioMock.instances.push(this);
  }

  load() {
    this.playbackRate = this.defaultPlaybackRate;
    this.onloadeddata?.();
  }

  play() {
    this.onplay?.();
    return Promise.resolve();
  }

  pause() {}
}

describe('useSpeech', () => {
  beforeEach(() => {
    SpecCompliantAudioMock.instances = [];
    globalThis.Audio = SpecCompliantAudioMock as unknown as typeof Audio;
  });

  test('applies the requested speed even when load() resets playbackRate', async () => {
    const hook = renderHook(() => useSpeech());

    let pending: Promise<void> | undefined;
    act(() => {
      pending = hook.result.current.speak('/audio/w1-1.mp3', 0.5);
    });

    const audio = SpecCompliantAudioMock.instances.at(-1);
    expect(audio).toBeDefined();
    expect(audio?.defaultPlaybackRate).toBe(0.5);
    expect(audio?.playbackRate).toBe(0.5);

    // 结束播放，让 promise 收敛
    act(() => {
      audio?.onended?.();
    });
    await pending;
    expect(hook.result.current.state).toBe('idle');
  });

  test('falls back to the kid-friendly default speed of 0.6', () => {
    const hook = renderHook(() => useSpeech());

    act(() => {
      void hook.result.current.speak('/audio/w1-1.mp3');
    });

    const audio = SpecCompliantAudioMock.instances.at(-1);
    expect(audio?.playbackRate).toBe(0.6);

    act(() => {
      audio?.onended?.();
    });
  });
});
