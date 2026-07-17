import { useMemo } from 'react';
import { motion } from 'framer-motion';
import ProgressRing from '@/components/progress/ProgressRing';
import StarMap from '@/components/progress/StarMap';
import AchievementWall from '@/components/progress/AchievementWall';
import WeeklyChart from '@/components/progress/WeeklyChart';
import HistoryAccordion from '@/components/progress/HistoryAccordion';
import { useLocalStorageContext } from '@/hooks/useLocalStorage';
import { useSpeech } from '@/hooks/useSpeech';
import { VOCABULARY_DATA } from '@/data/wordData';

export default function Progress() {
  const { progress } = useLocalStorageContext();
  const { speak } = useSpeech();

  const currentWeekWords = useMemo(
    () => VOCABULARY_DATA.filter((w) => w.week === progress.currentWeek),
    [progress.currentWeek]
  );

  const wordProgressInfo = useMemo(
    () =>
      currentWeekWords.map((w) => {
        const wp = progress.words.find((p) => p.wordId === w.id);
        return {
          wordId: w.id,
          learned: wp?.learned ?? false,
          score: wp?.score ?? 0,
        };
      }),
    [currentWeekWords, progress.words]
  );

  const learnedCount = wordProgressInfo.filter((w) => w.learned).length;
  const averageScore = useMemo(() => {
    const learned = wordProgressInfo.filter((w) => w.learned);
    if (learned.length === 0) return 0;
    return Math.round(learned.reduce((sum, w) => sum + w.score, 0) / learned.length);
  }, [wordProgressInfo]);

  // Build week history from all weeks
  const weekHistory = useMemo(() => {
    const allWeeks = Array.from(new Set(VOCABULARY_DATA.map((w) => w.week))).sort();
    return allWeeks.map((week) => {
      const weekWords = VOCABULARY_DATA.filter((w) => w.week === week);
      const wordEntries = weekWords.map((w) => {
        const wp = progress.words.find((p) => p.wordId === w.id);
        return {
          wordId: w.id,
          word: w.word,
          meaning: w.meaning,
          score: wp?.score ?? 0,
          date: wp?.lastAttemptAt?.split('T')[0] ?? '',
          audioUrl: w.audioUrl,
        };
      });
      const learned = wordEntries.filter((w) => w.score > 0);
      const avgScore = learned.length > 0
        ? learned.reduce((s, w) => s + w.score, 0) / learned.length
        : 0;

      return {
        week,
        words: wordEntries,
        averageScore: avgScore,
      };
    });
  }, [progress.words]);

  // Calculate real daily activity for the last 7 days based on word attempt dates
  const dailyActivity = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const activity: number[] = [];
    for (let i = 6; i >= 0; i--) {
      const day = new Date(today);
      day.setDate(day.getDate() - i);
      const dayStr = day.toISOString().split('T')[0];
      const count = progress.words.filter(
        (w) => w.lastAttemptAt && w.lastAttemptAt.split('T')[0] === dayStr
      ).length;
      activity.push(count);
    }
    return activity;
  }, [progress.words]);

  const totalLearned = progress.words.filter((w) => w.learned).length;
  // Count distinct days the user has practiced words
  const totalDays = useMemo(() => {
    const days = new Set<string>();
    progress.words.forEach((w) => {
      if (w.lastAttemptAt) {
        days.add(w.lastAttemptAt.split('T')[0]);
      }
    });
    return days.size;
  }, [progress.words]);
  const bestScore = useMemo(() => {
    const scores = progress.words.filter((w) => w.learned).map((w) => w.score);
    return scores.length > 0 ? Math.max(...scores) : 0;
  }, [progress.words]);

  const handlePlayWord = (audioUrl: string) => {
    speak(audioUrl, progress.settings.voiceSpeed);
  };

  return (
    <motion.div
      className="w-full max-w-[480px] mx-auto px-4 pb-8 flex flex-col gap-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Page Title */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
        className="pt-4"
      >
        <h1 className="font-nunito font-black text-2xl md:text-3xl text-soft-white">
          学习进度
        </h1>
        <p className="font-noto-sc text-sm text-dark-gray mt-1">
          追踪你的星际学习之旅
        </p>
      </motion.div>

      {/* Section 1: Overview Card */}
      <ProgressRing
        learned={learnedCount}
        total={5}
        streakDays={progress.streakDays}
        averageScore={averageScore}
      />

      {/* Section 2: Star Vocabulary Map */}
      <StarMap
        words={currentWeekWords}
        wordProgress={wordProgressInfo}
      />

      {/* Section 3: Achievement Badges Wall */}
      <AchievementWall progress={progress} />

      {/* Section 4: Weekly Stats Chart */}
      <WeeklyChart
        dailyActivity={dailyActivity}
        totalWords={totalLearned}
        totalDays={totalDays}
        bestScore={bestScore}
      />

      {/* Section 5: Learning History Accordion */}
      <HistoryAccordion
        weekHistory={weekHistory}
        onPlayWord={handlePlayWord}
      />
    </motion.div>
  );
}
