'use client';

import { motion, useSpring, useTransform, animate } from 'motion/react';
import { useEffect, useState } from 'react';
import { Shield, ArrowRight, Wallet, CheckCircle2 } from 'lucide-react';

interface RoyaltyDashboardProps {
  stemName: string;
  community: string;
  amount: number;
}

export function RoyaltyDashboard({ stemName, community, amount }: RoyaltyDashboardProps) {
  const [displayAmount, setDisplayAmount] = useState(0);

  useEffect(() => {
    const controls = animate(0, amount, {
      duration: 2,
      onUpdate: (value) => setDisplayAmount(value),
    });
    return () => controls.stop();
  }, [amount]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-2xl bg-zinc-900/80 backdrop-blur-xl border border-emerald-500/20 rounded-3xl p-6 shadow-2xl overflow-hidden relative"
    >
      {/* Animated Background Pulse */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-16 -mt-16 animate-pulse" />
      
      <div className="flex flex-col gap-6 relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield size={18} className="text-emerald-500" />
            <span className="text-xs font-bold tracking-widest uppercase text-emerald-500/80">Community Paid!</span>
          </div>
          <div className="flex items-center gap-1 text-[10px] font-mono text-zinc-500">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Mainnet Verified
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="space-y-1">
              <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">Asset Utilized</p>
              <p className="text-lg font-bold text-zinc-100">{stemName.replace(/_/g, ' ')}</p>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center border border-zinc-700">
                <Wallet size={20} className="text-emerald-500" />
              </div>
              <ArrowRight size={16} className="text-zinc-600" />
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                <CheckCircle2 size={20} className="text-emerald-500" />
              </div>
            </div>
          </div>

          <div className="bg-zinc-950/50 rounded-2xl p-4 border border-zinc-800 flex flex-col justify-between">
            <div className="space-y-1">
              <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">Recipient Vault</p>
              <p className="text-sm font-medium text-emerald-400">{community} Vault</p>
            </div>
            
            <div className="pt-4 border-t border-zinc-800/50 mt-4 space-y-2">
              <div className="flex justify-between items-end">
                <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">Micro-Royalty</p>
                <p className="text-2xl font-mono font-bold text-emerald-500">${displayAmount.toFixed(4)}</p>
              </div>
              <p className="text-[9px] text-zinc-500 leading-tight">
                Because we used their traditional sound, {(amount * 100).toFixed(1)} cents was just routed to the {community} Cultural Trust.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[9px] text-zinc-600 font-mono italic">
          <span>Hash: 0x7a...f92e</span>
          <span className="opacity-50">•</span>
          <span>Timestamp: {new Date().toLocaleTimeString()}</span>
        </div>
      </div>
    </motion.div>
  );
}
