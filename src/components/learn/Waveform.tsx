import { memo, useState } from 'react';
import { motion } from 'framer-motion';
import { stableRange } from '@/lib/stableRandom';

interface WaveformProps {
  isPlaying?: boolean;
  isRecording?: boolean;
  barCount?: number;
}

const Waveform = memo(function Waveform({
  isPlaying = false,
  isRecording = false,
  barCount = 20,
}: WaveformProps) {
  const [randomOffsets] = useState(() =>
    Array.from({ length: barCount }, () => Math.random() * 16)
  );

  if (!isPlaying && !isRecording) return null;

  return (
    <div className="flex items-center justify-center gap-[2px] h-10">
      {Array.from({ length: barCount }).map((_, i) => (
        <motion.div
          key={i}
          className="w-1 rounded-full"
          style={{
            background: isRecording
              ? `linear-gradient(to top, #34D399, #7B68EE)`
              : `linear-gradient(to top, #7B68EE, #9B8AF4)`,
          }}
          animate={
            isPlaying || isRecording
              ? {
                  height: [8, stableRange(i + 1, 16, 32), 8],
                }
              : { height: 8 }
          }
          transition={
            isPlaying || isRecording
              ? {
                  duration: 0.6,
                  repeat: Infinity,
                  delay: i * 0.03,
                  ease: 'easeInOut',
                }
              : { duration: 0.2 }
          }
        />
      ))}
    </div>
  );
});

export default Waveform;
