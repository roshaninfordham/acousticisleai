'use client';

import { motion, AnimatePresence } from 'motion/react';
import { Activity, Eye, Search, Brain, Check, Loader2 } from 'lucide-react';

export type AgentStatus = 'idle' | 'thinking' | 'success' | 'error';

interface Agent {
  id: string;
  name: string;
  icon: any;
  description: string;
}

const AGENTS: Agent[] = [
  { id: 'vision', name: 'Vision Agent', icon: Eye, description: 'Analyzing kinetic energy...' },
  { id: 'rhythm', name: 'Rhythm Agent', icon: Activity, description: 'Extracting BPM & Mood...' },
  { id: 'cultural', name: 'Cultural Agent', icon: Search, description: 'Searching archives...' },
  { id: 'orchestrator', name: 'Lead Orchestrator', icon: Brain, description: 'Synthesizing data...' },
];

interface AgentSwarmProps {
  statuses: Record<string, AgentStatus>;
  logs: string[];
}

export function AgentSwarm({ statuses, logs }: AgentSwarmProps) {
  return (
    <div className="w-full max-w-4xl relative">
      {/* Connecting Lines (SVG) */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20" style={{ zIndex: 0 }}>
        <motion.line 
          x1="12.5%" y1="30%" x2="37.5%" y2="30%" 
          stroke="currentColor" strokeWidth="1" 
          className="text-emerald-500"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: statuses.rhythm === 'thinking' || statuses.rhythm === 'success' ? 1 : 0 }}
        />
        <motion.line 
          x1="37.5%" y1="30%" x2="62.5%" y2="30%" 
          stroke="currentColor" strokeWidth="1" 
          className="text-emerald-500"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: statuses.cultural === 'thinking' || statuses.cultural === 'success' ? 1 : 0 }}
        />
        <motion.line 
          x1="62.5%" y1="30%" x2="87.5%" y2="30%" 
          stroke="currentColor" strokeWidth="1" 
          className="text-emerald-500"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: statuses.orchestrator === 'thinking' || statuses.orchestrator === 'success' ? 1 : 0 }}
        />
      </svg>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative z-10">
      {AGENTS.map((agent) => {
        const status = statuses[agent.id] || 'idle';
        return (
          <motion.div
            key={agent.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`relative p-4 rounded-2xl border transition-all duration-500 ${
              status === 'thinking' 
                ? 'bg-emerald-500/10 border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.1)]' 
                : status === 'success'
                ? 'bg-zinc-900/50 border-emerald-500/20'
                : 'bg-zinc-900/30 border-zinc-800 opacity-50'
            }`}
          >
            <div className="flex items-center gap-3 mb-2">
              <div className={`p-2 rounded-lg ${
                status === 'thinking' ? 'bg-emerald-500 text-zinc-950' : 'bg-zinc-800 text-zinc-400'
              }`}>
                <agent.icon size={16} className={status === 'thinking' ? 'animate-pulse' : ''} />
              </div>
              <div className="flex-1">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-100">{agent.name}</h4>
                <p className="text-[9px] text-zinc-500 font-mono truncate">{agent.description}</p>
              </div>
              {status === 'thinking' && <Loader2 size={12} className="animate-spin text-emerald-500" />}
              {status === 'success' && <Check size={12} className="text-emerald-500" />}
            </div>

            {/* Progress Bar */}
            <div className="h-1 w-full bg-zinc-800 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ 
                  width: status === 'thinking' ? '70%' : status === 'success' ? '100%' : '0%' 
                }}
                transition={{ duration: 2 }}
                className="h-full bg-emerald-500"
              />
            </div>
          </motion.div>
        );
      })}
      </div>

      {/* Live Log Terminal */}
      <div className="md:col-span-4 bg-black/40 border border-zinc-800/50 rounded-xl p-3 font-mono text-[10px] h-24 overflow-y-auto scrollbar-hide">
        <div className="flex items-center gap-2 mb-2 border-b border-zinc-800 pb-1">
          <div className="w-2 h-2 rounded-full bg-red-500/50" />
          <div className="w-2 h-2 rounded-full bg-amber-500/50" />
          <div className="w-2 h-2 rounded-full bg-emerald-500/50" />
          <span className="text-zinc-500 ml-2 uppercase tracking-tighter">Swarm Intelligence Log</span>
        </div>
        <AnimatePresence mode="popLayout">
          {logs.map((log, i) => (
            <motion.div
              key={`${log}-${i}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-emerald-500/80 mb-1 flex gap-2"
            >
              <span className="text-zinc-600">[{new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}]</span>
              <span>{log}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
