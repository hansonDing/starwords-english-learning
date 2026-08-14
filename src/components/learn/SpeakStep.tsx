import { useState, useEffect, useCallback, useRef, memo } from 'react';
import { motion } from 'framer-motion';
import { Mic, Circle, Play, Square } from 'lucide-react';
import type { Word } from '@/types';
import Waveform from './Waveform';

interface SpeakStepProps {
  word: Word;
  isRecording: boolean;
  isTranscribing: boolean;
  transcript: string;
  /** 最近一次跟读的录音回放地址，无则为 null */
  recordingUrl: string | null;
  onStartRecording: () => void;
  onStopRecording: () => void;
  /** 重读：清除上一次识别与录音 */
  onRetry: () => void;
  onScore: () => void;
}

const prompts = ['跟我一起读!', '大声读出来!', '你来试试!'];

const SpeakStep = memo(function SpeakStep({
  word,
  isRecording,
  isTranscribing,
  transcript,
  recordingUrl,
  onStartRecording,
  onStopRecording,
  onRetry,
  onScore,
}: SpeakStepProps) {
  const [prompt] = useState(() =>
    prompts[Math.floor(Math.random() * prompts.length)]
  );
  const [recordingTime, setRecordingTime] = useState(0);
  const hasRecorded =
    !isRecording && !isTranscribing && (transcript.length > 0 || !!recordingUrl);

  /* 回放孩子自己的录音 */
  const [playingMyVoice, setPlayingMyVoice] = useState(false);
  const myVoiceRef = useRef<HTMLAudioElement | null>(null);

  const stopMyVoice = useCallback(() => {
    if (myVoiceRef.current) {
      myVoiceRef.current.pause();
      myVoiceRef.current.src = '';
      myVoiceRef.current = null;
    }
    setPlayingMyVoice(false);
  }, []);

  const handlePlayMyVoice = useCallback(() => {
    if (!recordingUrl) return;
    if (playingMyVoice) {
      stopMyVoice();
      return;
    }
    const audio = new Audio(recordingUrl);
    myVoiceRef.current = audio;
    audio.onended = () => setPlayingMyVoice(false);
    audio.onerror = () => setPlayingMyVoice(false);
    audio
      .play()
      .then(() => setPlayingMyVoice(true))
      .catch(() => setPlayingMyVoice(false));
  }, [recordingUrl, playingMyVoice, stopMyVoice]);

  // 组件卸载时停止回放
  useEffect(() => stopMyVoice, [stopMyVoice]);

  // Recording timer（显示倒计时 + 5 秒自动停止，副作用不放在 setState 更新函数里）
  useEffect(() => {
    if (!isRecording) return;
    const interval = setInterval(() => {
      setRecordingTime((prev) => Math.min(prev + 1, 5));
    }, 1000);
    const stopTimer = setTimeout(() => onStopRecording(), 5000);
    return () => {
      clearInterval(interval);
      clearTimeout(stopTimer);
    };
  }, [isRecording, onStopRecording]);

  const handleMicPress = useCallback(() => {
    stopMyVoice();
    if (isRecording) {
      onStopRecording();
    } else if (hasRecorded) {
      // 已录过一次：点击麦克风 = 重读（无论读得怎么样都可以再来一次）
      setRecordingTime(0);
      onRetry();
      // Chrome 中停止识别后立即重新启动会失败，需留出间隔
      setTimeout(() => onStartRecording(), 300);
    } else {
      setRecordingTime(0);
      onStartRecording();
    }
  }, [isRecording, hasRecorded, onStartRecording, onStopRecording, onRetry, stopMyVoice]);

  // Highlight target word in phrase
  const renderPhrase = () => {
    const phrase = word.phrase;
    const target = word.word;
    const regex = new RegExp(`(${target})`, 'gi');
    const parts = phrase.split(regex);

    return (
      <span className="font-nunito font-semibold text-xl sm:text-[28px] leading-relaxed text-[#F8F9FC] opacity-60">
        {parts.map((part, i) =>
          part.toLowerCase() === target.toLowerCase() ? (
            <span key={i} className="text-star-gold opacity-100">
              {part}
            </span>
          ) : (
            <span key={i}>{part}</span>
          )
        )}
      </span>
    );
  };

  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto px-4">
      {/* Prompt */}
      <motion.p
        className="font-noto-sc font-bold text-xl sm:text-[22px] text-nebula-purple mb-6 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        {prompt}
      </motion.p>

      {/* Phrase prompt area */}
      <motion.div
        className="w-full rounded-2xl p-5 sm:p-6 mb-8 text-center"
        style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.4 }}
      >
        {renderPhrase()}
      </motion.div>

      {/* Word reminder */}
      <motion.div
        className="mb-6 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.3 }}
      >
        <span className="font-nunito font-black text-3xl sm:text-4xl text-soft-white">
          {word.word}
        </span>
        <span className="text-dark-gray font-noto-sc text-sm ml-2">
          {word.meaning}
        </span>
      </motion.div>

      {/* Mic Button */}
      <motion.div
        className="flex flex-col items-center gap-4"
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{
          delay: 0.2,
          duration: 0.5,
          ease: [0.34, 1.56, 0.64, 1] as [number, number, number, number],
        }}
      >
        <motion.button
          onClick={handleMicPress}
          className="relative w-20 h-20 rounded-full flex items-center justify-center cursor-pointer"
          style={{
            background: hasRecorded
              ? 'linear-gradient(135deg, #34D399 0%, #10B981 100%)'
              : isRecording
              ? 'linear-gradient(135deg, #FF6B6B 0%, #EF4444 100%)'
              : 'linear-gradient(135deg, #34D399 0%, #10B981 100%)',
            boxShadow: isRecording
              ? '0 0 30px rgba(255, 107, 107, 0.4)'
              : '0 4px 16px rgba(52, 211, 153, 0.3)',
          }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          animate={
            isRecording
              ? { scale: [1, 1.05, 1] }
              : { scale: 1 }
          }
          transition={
            isRecording
              ? { duration: 1, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 0.2 }
          }
        >
          {/* Recording ripple rings */}
          {isRecording && (
            <>
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="absolute inset-0 rounded-full"
                  style={{
                    border: '2px solid rgba(255, 107, 107, 0.5)',
                  }}
                  initial={{ scale: 1, opacity: 0.6 }}
                  animate={{ scale: 2.5, opacity: 0 }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    delay: i * 0.5,
                    ease: 'easeOut',
                  }}
                />
              ))}
            </>
          )}

          {/* Icon */}
          <div className="relative z-10">
            {isRecording ? (
              <Circle size={28} className="text-white" strokeWidth={3} />
            ) : (
              <Mic size={32} className="text-white" />
            )}
          </div>
        </motion.button>

        {/* Hint text */}
        <motion.p
          className="font-noto-sc text-sm text-dark-gray text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.3 }}
        >
          {isRecording
            ? `正在听... ${5 - recordingTime}秒`
            : isTranscribing
            ? '正在识别你读的内容...'
            : hasRecorded
            ? '点击麦克风可以重读，读好了就去看评分!'
            : '点击麦克风按钮，大声读出单词!'}
        </motion.p>

        {/* Waveform during recording */}
        {isRecording && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="w-full"
          >
            <Waveform isRecording={isRecording} />
          </motion.div>
        )}

        {/* Transcript display */}
        {hasRecorded && transcript && !isRecording && (
          <motion.div
            className="mt-2 p-3 rounded-xl text-center"
            style={{ backgroundColor: 'rgba(52, 211, 153, 0.1)' }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <p className="text-emerald-green font-noto-sc text-xs mb-1">识别到的内容:</p>
            <p className="text-soft-white font-nunito text-base">
              {transcript || '（未识别到语音）'}
            </p>
          </motion.div>
        )}

        {/* 本地离线识别进行中 */}
        {isTranscribing && (
          <motion.div
            className="mt-2 p-3 rounded-xl text-center"
            style={{ backgroundColor: 'rgba(123, 104, 238, 0.12)', border: '1px solid rgba(123, 104, 238, 0.35)' }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <p className="font-noto-sc text-xs" style={{ color: '#B8A9F5' }}>
              首次识别需加载离线模型（约 40MB），请稍等...
            </p>
          </motion.div>
        )}

        {/* 录到了声音但识别为空：明确提示，避免静默进入 0 分评分 */}
        {hasRecorded && !transcript && !isRecording && (
          <motion.div
            className="mt-2 p-3 rounded-xl text-center"
            style={{ backgroundColor: 'rgba(255, 193, 7, 0.12)', border: '1px solid rgba(255, 193, 7, 0.35)' }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <p className="font-noto-sc text-xs" style={{ color: '#FFC107' }}>
              没有听清你的声音，评分可能是 0 分哦！
            </p>
            <p className="font-noto-sc text-xs mt-1" style={{ color: 'rgba(255, 255, 255, 0.55)' }}>
              可以点麦克风再读一次；如果在预览窗口里，请用独立的 Chrome/Edge 浏览器打开
            </p>
          </motion.div>
        )}
      </motion.div>

      {/* Action Buttons: 听自己的声音 / 查看评分 */}
      {hasRecorded && !isRecording && (
        <motion.div
          className="mt-8 flex flex-col items-center gap-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
        >
          {recordingUrl && (
            <motion.button
              onClick={handlePlayMyVoice}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full font-noto-sc font-bold text-sm cursor-pointer"
              style={{
                background: playingMyVoice
                  ? 'rgba(52, 211, 153, 0.25)'
                  : 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(52, 211, 153, 0.4)',
                color: '#6EE7B7',
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {playingMyVoice ? (
                <>
                  <Square size={16} />
                  停止播放
                </>
              ) : (
                <>
                  <Play size={16} />
                  听听我的声音
                </>
              )}
            </motion.button>
          )}

          <motion.button
            onClick={onScore}
            className="px-8 py-3.5 rounded-full font-noto-sc font-bold text-base text-white cursor-pointer"
            style={{
              background: 'linear-gradient(135deg, #7B68EE 0%, #6B5CD6 100%)',
              boxShadow: '0 4px 16px rgba(123, 104, 238, 0.3)',
            }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            读好了，查看我的评分 →
          </motion.button>
        </motion.div>
      )}
    </div>
  );
});

export default SpeakStep;
