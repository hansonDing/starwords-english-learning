import { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import { ArrowLeft, Play, Pause, Calendar, Sparkles, Lock } from 'lucide-react';
import { DAILY_VIDEOS, getDailyVideoForDate, getTodayIndex } from '@/data/dailyVideos';

/* ---- Bilibili Embed ---- */
const BILI_EMBED = 'https://player.bilibili.com/player.html';
const BILI_BVID = 'BV1prsnzGEeY';

function buildEmbedUrl(page: number, autoplay: boolean): string {
  return `${BILI_EMBED}?bvid=${BILI_BVID}&page=${page}&high_quality=1&autoplay=${autoplay ? 1 : 0}&danmaku=0`;
}

export default function DailyVideo() {
  const navigate = useNavigate();
  const iframeRef = useRef<HTMLIFrameElement>(null);

  /* ---- State ---- */
  const todayIndex = getTodayIndex();
  const current = getDailyVideoForDate();
  const currentPage = current.page;
  const [isPlaying, setIsPlaying] = useState(false);

  const embedUrl = buildEmbedUrl(currentPage, isPlaying);

  /* ---- Handlers ---- */
  const handlePlay = useCallback(() => setIsPlaying(true), [setIsPlaying]);
  const handlePause = useCallback(() => setIsPlaying(false), [setIsPlaying]);

  const dayNames = ['日', '一', '二', '三', '四', '五', '六'];

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-space-navy via-[#0a0a2e] to-space-navy text-white overflow-x-hidden relative">
      {/* Background stars */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[15%] left-[25%] w-1 h-1 bg-star-gold rounded-full animate-pulse" />
        <div className="absolute top-[40%] right-[20%] w-1.5 h-1.5 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.7s' }} />
      </div>

      {/* Back button */}
      <button
        onClick={() => navigate('/')}
        className="absolute top-4 left-4 z-20 w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center hover:bg-white/20 transition-colors"
      >
        <ArrowLeft size={20} />
      </button>

      <div className="max-w-lg mx-auto px-4 pt-16 pb-8 relative z-10">
        {/* Title */}
        <motion.div
          className="text-center mb-6"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          <div className="flex items-center justify-center gap-2 mb-2">
            <Sparkles size={24} className="text-star-gold" />
            <h1 className="font-nunito font-black text-3xl bg-gradient-to-r from-star-gold to-nebula-purple bg-clip-text text-transparent">
              每日动画
            </h1>
          </div>
          <p className="text-lavender-mist/60 font-noto-sc text-sm">
            Super Simple Songs 经典英文儿歌 400+集
          </p>
        </motion.div>

        {/* Daily badge */}
        <motion.div
          className="flex items-center justify-center gap-3 mb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/10">
            <Calendar size={16} className="text-nebula-purple" />
            <span className="font-nunito font-bold text-sm">{current.title}</span>
            <span className="text-xs text-lavender-mist/40 bg-white/10 px-2 py-0.5 rounded-full font-noto-sc">
              {current.category}
            </span>
          </div>
        </motion.div>

        {/* Bilibili Video Player */}
        <motion.div
          className="relative rounded-2xl overflow-hidden bg-black/40 border border-white/10 shadow-2xl"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          key={currentPage} /* force re-mount on page change */
        >
          <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
            <iframe
              ref={iframeRef}
              className="absolute inset-0 w-full h-full"
              src={embedUrl}
              title={current.enTitle}
              style={{ border: 'none' }}
              allow="autoplay; fullscreen"
              allowFullScreen
            />
          </div>
        </motion.div>

        {/* Video Info & Controls */}
        <motion.div
          className="mt-4 bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="font-nunito font-bold text-lg text-white">{current.enTitle}</h2>
              <p className="font-noto-sc text-sm text-lavender-mist/60">{current.desc}</p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4 mt-4">
            {!isPlaying ? (
              <motion.button
                onClick={handlePlay}
                className="w-14 h-14 rounded-full bg-gradient-to-r from-star-gold to-[#FFE55C] flex items-center justify-center shadow-glow-gold hover:scale-105 transition-transform"
                whileTap={{ scale: 0.95 }}
              >
                <Play size={26} className="text-space-navy ml-0.5" />
              </motion.button>
            ) : (
              <motion.button
                onClick={handlePause}
                className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                whileTap={{ scale: 0.95 }}
              >
                <Pause size={26} className="text-white" />
              </motion.button>
            )}
          </div>
        </motion.div>

        {/* Weekly schedule - locked to one animation per day */}
        <motion.div
          className="mt-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <p className="font-noto-sc text-sm text-lavender-mist/50 mb-3 text-center">本周动画日程（每日解锁一部）</p>
          <div className="grid grid-cols-7 gap-1">
            {DAILY_VIDEOS.map((v, i) => {
              const isToday = i === todayIndex;
              return (
                <div
                  key={i}
                  className={`flex flex-col items-center py-2 rounded-xl border ${
                    isToday
                      ? 'bg-nebula-purple/30 border border-nebula-purple/40'
                      : 'bg-white/5 border-transparent opacity-50'
                  }`}
                >
                  <span className={`text-xs font-nunito ${isToday ? 'text-star-gold' : 'text-lavender-mist/40'}`}>
                    {dayNames[i]}
                  </span>
                  {isToday ? (
                    <span className="text-[10px] mt-1 font-noto-sc truncate max-w-full px-1 text-star-gold">
                      {v.title}
                    </span>
                  ) : (
                    <Lock size={12} className="mt-1 text-lavender-mist/30" />
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Credit */}
        <motion.p
          className="text-center text-lavender-mist/30 text-xs font-noto-sc mt-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          视频来自 Bilibili Super Simple Songs 合集
        </motion.p>
      </div>
    </div>
  );
}
