import { useState, useRef, useCallback, useEffect } from 'react';
import type { SpeechHook, SpeechState } from '@/types';

/* ------------------------------------------------------------------ */
/*  音频播放：优先使用本地预生成的 MP3 文件                          */
/*  通过 <audio> 元素播放，兼容所有浏览器                              */
/* ------------------------------------------------------------------ */

export function useSpeech(): SpeechHook {
  const [state, setState] = useState<SpeechState>('idle');
  const [transcript, setTranscript] = useState('');
  const [confidence, setConfidence] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [recordingUrl, setRecordingUrl] = useState<string | null>(null);
  const [isTranscribing, setIsTranscribing] = useState(false);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  /* 录音（MediaRecorder）：与语音识别并行，用于回放孩子自己的声音 */
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  /* 本地离线识别兜底：浏览器语音识别不可用时转写录音 */
  const recognitionEndedRef = useRef(false);
  const hasFinalResultRef = useRef(false);
  const pendingBlobRef = useRef<Blob | null>(null);
  const attemptIdRef = useRef(0);

  const runLocalTranscription = useCallback(async () => {
    const blob = pendingBlobRef.current;
    if (!blob) return;
    pendingBlobRef.current = null;
    const attemptId = attemptIdRef.current;
    setIsTranscribing(true);
    setState('scoring');
    try {
      const { transcribeAudioBlob } = await import('@/lib/localTranscriber');
      const text = await transcribeAudioBlob(blob);
      if (attemptIdRef.current !== attemptId) return; // 已重读/切词，丢弃过期结果
      if (text) {
        setTranscript(text);
        setError(null);
      } else {
        setError('没有听清你的声音，请再读一次');
      }
    } catch (err) {
      console.error('[LocalTranscribe] failed:', err);
      if (attemptIdRef.current !== attemptId) return;
      setError('离线识别加载失败，请检查网络后重试');
    } finally {
      if (attemptIdRef.current === attemptId) {
        setIsTranscribing(false);
        setState('idle');
      }
    }
  }, []);

  const maybeTranscribe = useCallback(() => {
    if (
      recognitionEndedRef.current &&
      pendingBlobRef.current &&
      !hasFinalResultRef.current
    ) {
      void runLocalTranscription();
    }
  }, [runLocalTranscription]);

  const clearRecordingUrl = useCallback(() => {
    setRecordingUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, []);

  const startAudioCapture = useCallback((): Promise<void> => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      return Promise.resolve();
    }
    return navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((stream) => {
        mediaStreamRef.current = stream;
        audioChunksRef.current = [];
        const recorder = new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;
        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) audioChunksRef.current.push(e.data);
        };
        recorder.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          if (audioChunksRef.current.length > 0) {
            const blob = new Blob(audioChunksRef.current, {
              type: recorder.mimeType || 'audio/webm',
            });
            setRecordingUrl((prev) => {
              if (prev) URL.revokeObjectURL(prev);
              return URL.createObjectURL(blob);
            });
            pendingBlobRef.current = blob;
            maybeTranscribe();
          }
          mediaRecorderRef.current = null;
          mediaStreamRef.current = null;
        };
        recorder.start();
      })
      .catch(() => {
        /* 录音不可用不影响语音识别主流程 */
      });
  }, [maybeTranscribe]);
  const stopAudioCapture = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      try {
        recorder.stop();
      } catch {
        /* ignore */
      }
    }
  }, []);

  /* 浏览器语音识别支持检测 */
  const isSupported =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  /* 录音能力：离线兜底与录音回放都依赖 getUserMedia + MediaRecorder，
     两者要求安全上下文（HTTPS 或 localhost） */
  const canRecord =
    typeof navigator !== 'undefined' &&
    !!navigator.mediaDevices?.getUserMedia &&
    typeof MediaRecorder !== 'undefined';

  /* ---- TTS：播放本地音频文件 ---- */
  const speak = useCallback(
    (audioUrl: string, speed?: number): Promise<void> => {
      return new Promise((resolve, reject) => {
        if (audioUrl.startsWith('tts:')) {
          const text = audioUrl.slice(4);
          if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
            setError('当前浏览器不支持语音合成');
            reject(new Error('Speech synthesis is not supported'));
            return;
          }

          if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.src = '';
          }

          window.speechSynthesis.cancel();
          setState('playing');
          setError(null);

          const utterance = new SpeechSynthesisUtterance(text);
          utterance.lang = 'en-US';
          utterance.rate = speed ?? 0.6;
          utterance.pitch = 1;
          utterance.volume = 1;

          utterance.onend = () => {
            setState('idle');
            resolve();
          };
          utterance.onerror = () => {
            setState('idle');
            setError('语音播放失败');
            reject(new Error('Speech synthesis failed'));
          };

          window.speechSynthesis.speak(utterance);
          return;
        }

        // 停止之前的音频
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current.src = '';
        }

        setState('playing');
        setError(null);

        const audio = new Audio(audioUrl);
        const rate = speed ?? 0.6; // 默认 0.6（儿童友好语速），可由调用方传入用户设置
        // 注意：HTML 规范中 load() 会把 playbackRate 重置为 defaultPlaybackRate，
        // 两者必须同时设置，否则语速调节不生效
        audio.defaultPlaybackRate = rate;
        audio.playbackRate = rate;
        audioRef.current = audio;

        audio.onloadeddata = () => {
          console.log('[Audio] loaded, duration:', audio.duration);
          // 双保险：部分浏览器 load 后仍会重置语速
          audio.playbackRate = rate;
        };

        audio.onplay = () => {
          console.log('[Audio] playing');
          setState('playing');
        };

        audio.onended = () => {
          console.log('[Audio] ended');
          setState('idle');
          resolve();
        };

        audio.onerror = (e) => {
          console.error('[Audio] error:', e, audio.error);
          setState('idle');
          setError('音频播放失败');
          reject(new Error(`Audio error: ${audio.error?.code}`));
        };

        // 加载并播放
        audio.load();
        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise.catch((err) => {
            console.error('[Audio] play() rejected:', err);
            setState('idle');
            if (err.name === 'NotAllowedError') {
              setError('请点击按钮播放音频（浏览器禁止自动播放）');
            } else {
              setError('音频播放失败: ' + err.message);
            }
            reject(err);
          });
        }
      });
    },
    []
  );

  /* ---- STT：开始录音 ---- */
  const startListening = useCallback(() => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch { /* ignore */ }
      recognitionRef.current = null;
    }
    attemptIdRef.current += 1;
    recognitionEndedRef.current = false;
    hasFinalResultRef.current = false;
    pendingBlobRef.current = null;

    if (!isSupported) {
      // 不支持在线识别（如 Firefox）：仍然录音，录音结束后走本地离线识别
      if (!canRecord) {
        setError(
          '当前浏览器既不支持在线语音识别，也无法录音，请改用 Chrome 或 Edge，并确认通过 https:// 或 localhost 访问'
        );
        return;
      }
      setError('当前浏览器不支持在线语音识别，将使用本地离线识别');
      recognitionEndedRef.current = true;
      setState('recording');
      void startAudioCapture();
      return;
    }

    const SpeechRecognitionAPI =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      setError('浏览器不支持语音识别，将使用本地离线识别');
      recognitionEndedRef.current = true;
      setState('recording');
      void startAudioCapture();
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setState('recording');
      setTranscript('');
      setConfidence(0);
      setError(null);
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalTranscript = '';
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalTranscript += result[0].transcript;
          setConfidence(result[0].confidence);
        } else {
          interimTranscript += result[0].transcript;
        }
      }
      if (finalTranscript) {
        hasFinalResultRef.current = true;
        setTranscript(finalTranscript);
      } else if (interimTranscript) {
        setTranscript(interimTranscript);
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error === 'aborted') return;
      if (event.error === 'no-speech') {
        setError('没有检测到语音，请大声对着麦克风再试一次');
      } else if (event.error === 'audio-capture') {
        setError('无法访问麦克风，请检查麦克风是否连接正常');
      } else if (event.error === 'not-allowed') {
        setError('麦克风权限被拒绝。请在浏览器地址栏点击麦克风图标，选择"允许"');
      } else if (event.error === 'network') {
        setError('网络连接问题，语音识别需要联网才能使用');
      } else if (event.error === 'service-not-allowed') {
        setError('当前环境（如 iframe 预览）不支持麦克风，请点击浏览器地址栏链接，用独立窗口打开');
      } else {
        setError(`语音识别错误: ${event.error}，请刷新页面重试`);
      }
      setState('idle');
    };

    recognition.onend = () => {
      recognitionRef.current = null;
      recognitionEndedRef.current = true;
      setState('idle');
      maybeTranscribe();
    };

    /* Chrome 已知行为：语音识别运行期间再调用 getUserMedia 抢占麦克风，
       会导致识别立即中止（aborted）。因此必须先启动录音（获取麦克风），
       再启动识别；录音失败不影响识别主流程。 */
    const beginRecognition = () => {
      try {
        recognition.start();
        recognitionRef.current = recognition;
      } catch {
        setError('启动录音失败');
        setState('idle');
      }
    };
    // 麦克风获取最多等待 3 秒，避免权限弹窗未处理时识别迟迟不启动
    const micWait = new Promise<void>((resolve) => setTimeout(resolve, 3000));
    void Promise.race([startAudioCapture(), micWait]).then(beginRecognition, beginRecognition);
  }, [isSupported, canRecord, startAudioCapture, maybeTranscribe]);

  /* ---- STT：停止录音 ---- */
  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch { /* ignore */ }
      recognitionRef.current = null;
    }
    stopAudioCapture();
    setState('idle');
  }, [stopAudioCapture]);

  /* ---- 重置录音状态（切换单词或重读时调用） ---- */
  const resetTranscript = useCallback(() => {
    attemptIdRef.current += 1;
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch { /* ignore */ }
      recognitionRef.current = null;
    }
    stopAudioCapture();
    clearRecordingUrl();
    recognitionEndedRef.current = false;
    hasFinalResultRef.current = false;
    pendingBlobRef.current = null;
    setTranscript('');
    setConfidence(0);
    setError(null);
    setIsTranscribing(false);
    setState('idle');
  }, [stopAudioCapture, clearRecordingUrl]);

  /* 清理 */
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch { /* ignore */ }
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
      const recorder = mediaRecorderRef.current;
      if (recorder && recorder.state !== 'inactive') {
        try { recorder.stop(); } catch { /* ignore */ }
      }
      mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
      window.speechSynthesis?.cancel();
    };
  }, []);

  return {
    state,
    speak,
    startListening,
    stopListening,
    resetTranscript,
    transcript,
    confidence,
    recordingUrl,
    isTranscribing,
    isSupported,
    error,
  };
}

/* ------------------------------------------------------------------ */
/*  发音评分                                                           */
/* ------------------------------------------------------------------ */
export function calculatePronunciationScore(
  targetWord: string,
  spokenText: string
): {
  score: number;
  feedback: string;
  details: { accuracy: number; fluency: number; completeness: number };
} {
  if (!spokenText || spokenText.trim().length === 0) {
    return {
      score: 0,
      feedback: '没有听到声音哦，再试一次吧！',
      details: { accuracy: 0, fluency: 0, completeness: 0 },
    };
  }

  const spoken = spokenText.toLowerCase().trim();
  const target = targetWord.toLowerCase().trim();

  const words = spoken.split(/\s+/);
  const hasTargetWord = words.some((w) => w.includes(target) || target.includes(w));

  let accuracy = 0;
  for (const word of words) {
    const similarity = levenshteinSimilarity(word, target);
    accuracy = Math.max(accuracy, similarity);
  }

  if (hasTargetWord || accuracy > 0.7) {
    accuracy = Math.min(1, accuracy + 0.15);
  }

  const fluency = Math.min(1, spoken.length / Math.max(target.length, 1));
  const completeness = hasTargetWord ? 1 : Math.min(1, accuracy * 1.2);

  const score = Math.round(
    (accuracy * 0.5 + fluency * 0.25 + completeness * 0.25) * 100
  );

  let feedback: string;
  if (score >= 95) feedback = '太棒了！发音完美！';
  else if (score >= 80) feedback = '很不错！继续加油！';
  else if (score >= 60) feedback = '有进步！再练习一次会更好！';
  else if (score >= 30) feedback = '继续加油！跟着声音再读一遍！';
  else feedback = '别灰心！多听几遍再跟读！';

  return {
    score: Math.min(100, Math.max(0, score)),
    feedback,
    details: {
      accuracy: Math.round(accuracy * 100),
      fluency: Math.round(fluency * 100),
      completeness: Math.round(completeness * 100),
    },
  };
}

function levenshteinSimilarity(a: string, b: string): number {
  const matrix: number[][] = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  const distance = matrix[b.length][a.length];
  const maxLen = Math.max(a.length, b.length);
  return maxLen === 0 ? 1 : 1 - distance / maxLen;
}
