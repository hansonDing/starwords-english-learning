export interface Word {
  id: string;
  word: string;
  phonetic: string;
  meaning: string;
  phrase: string;
  phraseMeaning: string;
  difficulty: number;
  week: number;
  /** 单词发音（统一为 TTS 读单词本身） */
  audioUrl: string;
  /** 例句朗读音频（本地 mp3 或 TTS 句子） */
  phraseAudioUrl: string;
  imageUrl: string;
}

export interface WordProgress {
  wordId: string;
  learned: boolean;
  score: number;
  attempts: number;
  lastAttemptAt: string | null;
}

export interface LearningProgress {
  currentWeek: number;
  words: WordProgress[];
  streakDays: number;
  lastLearnedDate: string | null;
  achievements: string[];
  settings: {
    voiceSpeed: number;
    difficulty: 'easy' | 'normal' | 'hard';
  };
}

export interface ScoreResult {
  score: number;
  feedback: string;
  details: {
    accuracy: number;
    fluency: number;
    completeness: number;
  };
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  condition: (progress: LearningProgress) => boolean;
}

export type SpeechState = 'idle' | 'playing' | 'recording' | 'scoring';

export interface SpeechHook {
  state: SpeechState;
  speak: (audioUrl: string, speed?: number) => Promise<void>;
  startListening: () => void;
  stopListening: () => void;
  resetTranscript: () => void;
  transcript: string;
  confidence: number;
  /** 最近一次跟读的真实录音回放地址（无录音能力时为 null） */
  recordingUrl: string | null;
  /** 正在执行本地离线识别（Whisper） */
  isTranscribing: boolean;
  isSupported: boolean;
  error: string | null;
}
