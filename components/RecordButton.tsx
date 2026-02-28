'use client';

import { motion } from 'motion/react';
import { Mic, Square } from 'lucide-react';

interface RecordButtonProps {
  isRecording: boolean;
  onClick: () => void;
}

export function RecordButton({ isRecording, onClick }: RecordButtonProps) {
  return (
    <div className="relative flex items-center justify-center">
      {/* Outer pulsing rings */}
      {isRecording && (
        <>
          <motion.div
            initial={{ scale: 1, opacity: 0.5 }}
            animate={{ scale: 1.8, opacity: 0 }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
            className="absolute w-32 h-32 rounded-full bg-emerald-500/20 border border-emerald-500/30"
          />
          <motion.div
            initial={{ scale: 1, opacity: 0.3 }}
            animate={{ scale: 2.5, opacity: 0 }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeOut", delay: 0.5 }}
            className="absolute w-32 h-32 rounded-full bg-emerald-500/10 border border-emerald-500/20"
          />
        </>
      )}

      {/* Main Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={onClick}
        className={`relative z-10 w-40 h-40 rounded-full flex items-center justify-center transition-all duration-500 ${
          isRecording 
            ? 'bg-emerald-500 text-zinc-950 shadow-[0_0_80px_rgba(16,185,129,0.6)]' 
            : 'bg-zinc-900 border-2 border-zinc-800 text-emerald-500 hover:border-emerald-500 shadow-[0_0_40px_rgba(16,185,129,0.1)]'
        }`}
      >
        <motion.div
          animate={{ scale: isRecording ? [1, 1.1, 1] : 1 }}
          transition={{ duration: 1, repeat: Infinity }}
          className="flex flex-col items-center gap-2"
        >
          {isRecording ? (
            <>
              <Square size={40} fill="currentColor" />
              <span className="text-[10px] font-bold uppercase tracking-widest">Stop Jam</span>
            </>
          ) : (
            <>
              <Mic size={40} />
              <span className="text-[10px] font-bold uppercase tracking-widest">Start Jamming</span>
            </>
          )}
        </motion.div>
      </motion.button>
    </div>
  );
}
