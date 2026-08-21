import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { MemoryRouter } from 'react-router';
import Learn from './Learn';

/* 回归测试背景：Firefox 等浏览器没有 SpeechRecognition API。
   Learn 页面曾因此直接拦截录音按钮，导致 useSpeech 内已实现的
   本地离线识别兜底（MediaRecorder + Whisper）永远无法触达。
   这里模拟“不支持在线识别”的 useSpeech，验证点击麦克风仍能开始录音。 */

const startListening = vi.fn();
const stopListening = vi.fn();
const resetTranscript = vi.fn();

vi.mock('@/hooks/useSpeech', () => ({
  useSpeech: () => ({
    state: 'idle',
    speak: vi.fn(() => Promise.resolve()),
    startListening,
    stopListening,
    resetTranscript,
    transcript: '',
    confidence: 0,
    recordingUrl: null,
    isTranscribing: false,
    isSupported: false, // 如 Firefox：无 SpeechRecognition API
    error: null,
  }),
  calculatePronunciationScore: vi.fn(() => ({
    score: 0,
    feedback: '',
    details: { accuracy: 0, fluency: 0, completeness: 0 },
  })),
}));

describe('Learn 页面跨浏览器录音入口', () => {
  beforeEach(() => {
    localStorage.clear();
    startListening.mockClear();
    stopListening.mockClear();
    resetTranscript.mockClear();
  });

  test('浏览器不支持在线识别时，点击麦克风仍会开始录音（走离线兜底）', async () => {
    render(
      <MemoryRouter>
        <Learn />
      </MemoryRouter>
    );

    // 聆听环节的“下一步”按钮在 200ms 后出现
    const nextBtn = await screen.findByText(/下一步: 跟读练习/);
    fireEvent.click(nextBtn);

    // 跟读环节：麦克风按钮是圆形图标按钮（等待步骤切换动画挂载）
    await waitFor(() => {
      const micButtons = screen.getAllByRole('button');
      expect(
        micButtons.some((b) => b.className.includes('w-20 h-20'))
      ).toBe(true);
    });
    const mic = screen
      .getAllByRole('button')
      .find((b) => b.className.includes('w-20 h-20'))!;
    fireEvent.click(mic);

    expect(startListening).toHaveBeenCalledTimes(1);
    // 不应再出现“浏览器不支持”的拦截提示
    expect(screen.queryByText(/不支持语音识别/)).toBeNull();
  });
});
