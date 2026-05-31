import { fireEvent, render, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import SpellingChallenge from './SpellingChallenge';
import type { Word } from '@/types';

const apple: Word = {
  id: 'w1-1',
  word: 'apple',
  phonetic: '/apple/',
  meaning: 'apple',
  phrase: 'An apple',
  phraseMeaning: 'An apple',
  difficulty: 1,
  week: 1,
  audioUrl: '/audio/apple.mp3',
  imageUrl: '/images/apple.png',
};

describe('SpellingChallenge', () => {
  beforeEach(() => {
    class MockSpeechSynthesisUtterance {
      lang = '';
      rate = 1;
      pitch = 1;
      volume = 1;
      onend: ((event: SpeechSynthesisEvent) => void) | null = null;
      onerror: ((event: SpeechSynthesisErrorEvent) => void) | null = null;
      text: string;

      constructor(text: string) {
        this.text = text;
      }
    }

    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      configurable: true,
      value: MockSpeechSynthesisUtterance,
    });
    Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
      configurable: true,
      value: MockSpeechSynthesisUtterance,
    });

    const speak = vi.fn((utterance: SpeechSynthesisUtterance) => {
      utterance.onend?.(new Event('end') as SpeechSynthesisEvent);
    });

    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        cancel: vi.fn(),
        speak,
      },
    });
  });

  test('calls onComplete with final spelling results', async () => {
    const onComplete = vi.fn();
    render(<SpellingChallenge words={[apple]} onComplete={onComplete} />);

    for (const key of ['A', 'P', 'P', 'L', 'E', 'Enter']) {
      fireEvent.keyDown(window, { key });
    }

    await waitFor(() => {
      expect(onComplete).toHaveBeenCalledWith([
        { word: 'apple', correct: true, score: 20 },
      ]);
    });
  });
});
