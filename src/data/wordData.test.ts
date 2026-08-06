import { describe, expect, test } from 'vitest';
import { VOCABULARY_DATA, WORDS_PER_WEEK } from './wordData';

describe('VOCABULARY_DATA', () => {
  test('contains 200 unique words grouped into 40 five-word weeks', () => {
    expect(VOCABULARY_DATA).toHaveLength(200);
    expect(WORDS_PER_WEEK).toBe(5);

    const ids = new Set(VOCABULARY_DATA.map((word) => word.id));
    const words = new Set(
      VOCABULARY_DATA.map((word) => word.word.toLocaleLowerCase())
    );

    expect(ids.size).toBe(200);
    expect(words.size).toBe(200);

    for (let week = 1; week <= 40; week++) {
      expect(VOCABULARY_DATA.filter((word) => word.week === week)).toHaveLength(
        WORDS_PER_WEEK
      );
    }
  });

  test('word audio always speaks the word itself via TTS', () => {
    for (const word of VOCABULARY_DATA) {
      // 防止再次出现“播放音频读的是例句/其他词”导致音画不匹配
      expect(word.audioUrl).toBe('tts:' + word.word);
      expect(word.phraseAudioUrl.length).toBeGreaterThan(0);
    }
  });
});
