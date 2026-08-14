import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { calculatePronunciationScore, useSpeech } from './useSpeech';

/* 拦截对离线转写的动态导入，按用例控制成功/失败/延迟行为 */
const transcriberState = vi.hoisted(() => ({
  next: ((): Promise<string> => Promise.resolve('')) as (blob: Blob) => Promise<string>,
}));

vi.mock('@/lib/localTranscriber', () => ({
  transcribeAudioBlob: (blob: Blob) => transcriberState.next(blob),
  preloadTranscriber: () => Promise.resolve(),
}));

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

/* 模拟语音识别与 MediaRecorder，记录调用顺序，验证“先取麦克风、后启动识别”。
   Chrome 中若在识别运行期间抢占麦克风，识别会立即中止（aborted）。 */
class MockRecognition {
  static starts = 0;
  lang = '';
  interimResults = false;
  continuous = false;
  maxAlternatives = 1;
  onstart: (() => void) | null = null;
  onresult: (() => void) | null = null;
  onerror: ((e: unknown) => void) | null = null;
  onend: (() => void) | null = null;

  start() {
    MockRecognition.starts += 1;
    MockRecognition.order?.push('recognition.start');
    this.onstart?.();
  }
  stop() {}

  static order: string[] | null = null;
}

class MockMediaRecorder {
  static instances: MockMediaRecorder[] = [];
  state = 'inactive';
  mimeType = 'audio/webm';
  ondataavailable: ((e: { data: Blob }) => void) | null = null;
  onstop: (() => void) | null = null;

  constructor() {
    MockMediaRecorder.instances.push(this);
  }

  start() {
    this.state = 'recording';
  }
  stop() {
    this.state = 'inactive';
    this.onstop?.();
  }
}

function installRecognitionMocks(order: string[]) {
  MockRecognition.starts = 0;
  MockRecognition.order = order;
  Object.defineProperty(window, 'webkitSpeechRecognition', {
    value: MockRecognition,
    configurable: true,
  });
  Object.defineProperty(globalThis, 'MediaRecorder', {
    value: MockMediaRecorder,
    configurable: true,
  });
  Object.defineProperty(navigator, 'mediaDevices', {
    value: {
      getUserMedia: () => {
        order.push('getUserMedia');
        return Promise.resolve({ getTracks: () => [] } as unknown as MediaStream);
      },
    },
    configurable: true,
  });
}

describe('useSpeech', () => {
  beforeEach(() => {
    SpecCompliantAudioMock.instances = [];
    globalThis.Audio = SpecCompliantAudioMock as unknown as typeof Audio;
    MockRecognition.starts = 0;
    MockMediaRecorder.instances = [];
  });

  test('starts microphone capture before speech recognition (Chrome aborts otherwise)', async () => {
    const order: string[] = [];
    installRecognitionMocks(order);
    const hook = renderHook(() => useSpeech());

    act(() => {
      hook.result.current.startListening();
    });
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(order).toEqual(['getUserMedia', 'recognition.start']);
    expect(MockRecognition.starts).toBe(1);
    expect(hook.result.current.state).toBe('recording');
  });

  test('starts recognition even when microphone capture fails', async () => {
    MockRecognition.starts = 0;
    Object.defineProperty(window, 'webkitSpeechRecognition', {
      value: MockRecognition,
      configurable: true,
    });
    Object.defineProperty(globalThis, 'MediaRecorder', {
      value: MockMediaRecorder,
      configurable: true,
    });
    Object.defineProperty(navigator, 'mediaDevices', {
      value: {
        getUserMedia: () => Promise.reject(new Error('denied')),
      },
      configurable: true,
    });

    const hook = renderHook(() => useSpeech());
    act(() => {
      hook.result.current.startListening();
    });
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(MockRecognition.starts).toBe(1);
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

describe('calculatePronunciationScore', () => {
  test('空文本得 0 分并给出友好提示', () => {
    const r = calculatePronunciationScore('cat', '');
    expect(r.score).toBe(0);
    expect(r.details).toEqual({ accuracy: 0, fluency: 0, completeness: 0 });
    expect(r.feedback).toBe('没有听到声音哦，再试一次吧！');
  });

  test('精确命中不区分大小写，得满分', () => {
    const r = calculatePronunciationScore('cat', 'CAT');
    expect(r.score).toBe(100);
    expect(r.feedback).toBe('太棒了！发音完美！');
  });

  test('近似发音仍能拿到通过分', () => {
    const r = calculatePronunciationScore('cat', 'catt');
    expect(r.score).toBeGreaterThanOrEqual(80);
  });

  test('无关单词得分明显偏低', () => {
    const r = calculatePronunciationScore('cat', 'banana');
    expect(r.score).toBeLessThan(60);
    expect(r.details.accuracy).toBeLessThanOrEqual(30);
  });
});

describe('useSpeech 本地离线识别兑底', () => {
  function installOfflineCaptureMocks() {
    // 前面的用例可能已挂载识别 API，这里模拟完全不支持在线识别的浏览器（如 Electron 内嵌）
    delete (window as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;
    delete (window as { SpeechRecognition?: unknown }).SpeechRecognition;
    Object.defineProperty(globalThis, 'MediaRecorder', {
      value: MockMediaRecorder,
      configurable: true,
    });
    Object.defineProperty(navigator, 'mediaDevices', {
      value: {
        getUserMedia: () =>
          Promise.resolve({ getTracks: () => [] } as unknown as MediaStream),
      },
      configurable: true,
    });
    // jsdom 未实现 URL.createObjectURL
    Object.defineProperty(URL, 'createObjectURL', {
      value: () => 'blob:mock',
      configurable: true,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      value: () => undefined,
      configurable: true,
    });
  }

  async function flushMicrotasks() {
    for (let i = 0; i < 6; i++) await Promise.resolve();
  }

  async function captureWithRecorder() {
    const hook = renderHook(() => useSpeech());
    act(() => {
      hook.result.current.startListening();
    });
    await act(async () => {
      await flushMicrotasks();
    });
    const recorder = MockMediaRecorder.instances.at(-1);
    expect(recorder).toBeDefined();
    return { hook, recorder: recorder as MockMediaRecorder };
  }

  test('在线识别不可用时，录音结束后走本地离线转写', async () => {
    transcriberState.next = () => Promise.resolve('cat');
    installOfflineCaptureMocks();
    const { hook, recorder } = await captureWithRecorder();

    await act(async () => {
      recorder.ondataavailable?.({ data: new Blob(['audio']) });
      recorder.onstop?.();
      await flushMicrotasks();
    });

    expect(hook.result.current.transcript).toBe('cat');
    expect(hook.result.current.recordingUrl).toBe('blob:mock');
    expect(hook.result.current.isTranscribing).toBe(false);
    expect(hook.result.current.state).toBe('idle');
    expect(hook.result.current.error).toBeNull();
  });

  test('本地转写失败时给出可读错误并复位状态', async () => {
    transcriberState.next = () => Promise.reject(new Error('boom'));
    installOfflineCaptureMocks();
    const { hook, recorder } = await captureWithRecorder();

    await act(async () => {
      recorder.ondataavailable?.({ data: new Blob(['audio']) });
      recorder.onstop?.();
      await flushMicrotasks();
    });

    expect(hook.result.current.error).toBe('离线识别加载失败，请检查网络后重试');
    expect(hook.result.current.isTranscribing).toBe(false);
    expect(hook.result.current.state).toBe('idle');
  });

  test('重读（resetTranscript）后丢弃过期的转写结果', async () => {
    let release!: (text: string) => void;
    transcriberState.next = () =>
      new Promise((resolve) => {
        release = resolve;
      });
    installOfflineCaptureMocks();
    const { hook, recorder } = await captureWithRecorder();

    await act(async () => {
      recorder.ondataavailable?.({ data: new Blob(['audio']) });
      recorder.onstop?.();
      await flushMicrotasks();
    });
    expect(hook.result.current.isTranscribing).toBe(true);

    act(() => {
      hook.result.current.resetTranscript();
    });
    await act(async () => {
      release('stale');
      await flushMicrotasks();
    });

    expect(hook.result.current.transcript).toBe('');
    expect(hook.result.current.isTranscribing).toBe(false);
    expect(hook.result.current.state).toBe('idle');
  });
});
