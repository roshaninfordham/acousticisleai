'use client';

import { motion } from 'motion/react';
import { useEffect, useState } from 'react';

export function Waveform({ isRecording, energyLevel = 5 }: { isRecording: boolean; energyLevel?: number }) {
  const [bars, setBars] = useState<number[]>(new Array(40).fill(10));

  useEffect(() => {
    if (!isRecording) return;

    const interval = setInterval(() => {
      const baseHeight = energyLevel * 2;
      setBars(prev => prev.map(() => Math.floor(Math.random() * (40 + baseHeight)) + 10));
    }, 100 - (energyLevel * 5));

    return () => clearInterval(interval);
  }, [isRecording, energyLevel]);

  return (
    <div className="flex items-center justify-center gap-1 h-24 w-full max-w-2xl mx-auto overflow-hidden">
      {bars.map((height, i) => (
        <motion.div
          key={i}
          initial={{ height: 10 }}
          animate={{ height: isRecording ? height : 10 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          className={`w-1 rounded-full ${
            isRecording ? 'bg-emerald-500' : 'bg-zinc-800'
          }`}
        />
      ))}
    </div>
  );
}
