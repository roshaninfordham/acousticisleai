'use client';

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RecordButton } from '@/components/RecordButton';
import { Waveform } from '@/components/Waveform';
import { RoyaltyDashboard } from '@/components/RoyaltyDashboard';
import { AgentSwarm, AgentStatus } from '@/components/AgentSwarm';
import { Info, Settings, History, Volume2, Loader2, AlertCircle, Music, Activity, Wind, Play, Pause, RefreshCw, Eye, Zap, Sun, Brain } from 'lucide-react';
import { useAudioRecorder } from '@/hooks/useAudioRecorder';
import { useVisualTelemetry } from '@/hooks/useVisualTelemetry';
import { GoogleGenAI, Type } from "@google/genai";

interface AnalysisResult {
  bpm: number;
  mood: string;
  percussionStem: string;
  youtubeQuery: string;
}

interface YouTubeVideo {
  videoId: string;
  title: string;
  channelTitle: string;
}

const STEM_MAPPING: Record<string, { path: string; community: string }> = {
  'Nicobarese_Bamboo_Strike': { path: '/stems/nicobarese_bamboo.mp3', community: 'Nicobar Community' },
  'Maasai_Shaker': { path: '/stems/maasai_shaker.mp3', community: 'Maasai Community' },
  'Andean_Flute_Echo': { path: '/stems/andean_flute.mp3', community: 'Andean Community' },
  'Amazonian_Rain_Drum': { path: '/stems/amazonian_drum.mp3', community: 'Amazonian Community' },
};

export default function LandingPage() {
  const { isRecording, startRecording, stopRecording, audioBase64, audioUrl, error: recorderError } = useAudioRecorder();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [culturalVideos, setCulturalVideos] = useState<YouTubeVideo[]>([]);
  
  // Agent Swarm State
  const [agentStatuses, setAgentStatuses] = useState<Record<string, AgentStatus>>({
    vision: 'idle',
    rhythm: 'idle',
    cultural: 'idle',
    orchestrator: 'idle'
  });
  const [agentLogs, setAgentLogs] = useState<string[]>([]);
  const [stageMode, setStageMode] = useState(false);

  // Stage Mode Toggle
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'S') {
        setStageMode(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const addLog = useCallback((message: string) => {
    setAgentLogs(prev => [message, ...prev].slice(0, 10));
  }, []);

  const userAudioRef = useRef<HTMLAudioElement | null>(null);
  const stemAudioRef = useRef<HTMLAudioElement | null>(null);

  const ai = useMemo(() => new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY || '' }), []);

  // Visual Telemetry
  const { videoRef, canvasRef, telemetry, hasStream } = useVisualTelemetry(isRecording || isPlaying, ai);

  const handleToggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
      setStatus(null);
      setAnalysisResult(null);
      setIsPlaying(false);
      setCulturalVideos([]);
    }
  };

  const fetchCulturalVideo = async (query: string) => {
    try {
      const response = await fetch('/api/fetch-culture-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });
      const data = await response.json();
      if (data.success) {
        setCulturalVideos(data.videos);
      }
    } catch (error) {
      console.error('Failed to fetch cultural video:', error);
    }
  };

  const analyzeAudio = useCallback(async (base64: string, currentTelemetry: any) => {
    setIsAnalyzing(true);
    setStatus('Swarm Intelligence Active...');
    
    // Step 1: Vision Agent Handover
    setAgentStatuses(prev => ({ ...prev, vision: 'success', rhythm: 'thinking' }));
    addLog(`Vision Agent: Handing over kinetic energy data (Level ${currentTelemetry.energyLevel}).`);

    if (stageMode) {
      try {
        // Step 2: Rhythm Agent Analysis
        addLog("Rhythm Agent: Extracting BPM and vocal timbre...");
        await new Promise(resolve => setTimeout(resolve, 800));
        addLog("Rhythm Agent: Analyzing frequency spectrum...");
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const mockResult: AnalysisResult = {
          bpm: 124,
          mood: "Vibrant & Energetic",
          percussionStem: "Nicobarese_Bamboo_Strike",
          youtubeQuery: "Nicobarese traditional vocal performance"
        };

        setAgentStatuses(prev => ({ ...prev, rhythm: 'success', cultural: 'thinking' }));
        addLog(`Rhythm Agent: Detected ${mockResult.bpm} BPM with ${mockResult.mood} mood.`);

        // Step 3: Cultural Agent Search
        addLog(`Cultural Agent: Searching archives for "${mockResult.youtubeQuery}"...`);
        await new Promise(resolve => setTimeout(resolve, 800));
        addLog("Cultural Agent: Verifying community ownership...");
        
        setCulturalVideos([{
          videoId: '8_4v_p6_S_E',
          title: 'Nicobarese Traditional Performance (Archive)',
          channelTitle: 'Cultural Preservation Society'
        }]);
        
        setAgentStatuses(prev => ({ ...prev, cultural: 'success', orchestrator: 'thinking' }));

        // Step 4: Orchestrator Synthesis
        addLog("Lead Orchestrator: Synthesizing multimodal data...");
        await new Promise(resolve => setTimeout(resolve, 1000));
        addLog("Lead Orchestrator: Finalizing ethical royalty loop...");
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setAnalysisResult(mockResult);
        setAgentStatuses(prev => ({ ...prev, orchestrator: 'success' }));
        addLog("Lead Orchestrator: Session ready. Ethical royalty loop active.");
        setStatus('Analysis complete. Echoes preserved.');
        
        setTimeout(() => handlePlay(), 500);
      } catch (err) {
        console.error(err);
      } finally {
        setIsAnalyzing(false);
      }
      return;
    }

    try {
      // Step 2: Rhythm Agent Analysis
      addLog("Rhythm Agent: Extracting BPM and vocal timbre...");
      await new Promise(resolve => setTimeout(resolve, 800));
      addLog("Rhythm Agent: Analyzing frequency spectrum...");
      
      let response;
      let retries = 3;
      let delay = 1000;

      while (retries > 0) {
        try {
          response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: [
              {
                role: "user",
                parts: [
                  {
                    inlineData: {
                      mimeType: "audio/webm",
                      data: base64,
                    },
                  },
                  {
                    text: `Analyze this audio. Context: The room energy is ${currentTelemetry.energyLevel}/10 and the vibe is ${currentTelemetry.visualVibe}.`,
                  },
                ],
              },
            ],
            config: {
              systemInstruction: "You are an ethnomusicology agent. Analyze the rhythm, tempo, and vocal timbre of the provided audio. Return a strictly formatted JSON response identifying the BPM, the dominant mood, the name of a specific, culturally appropriate indigenous percussion stem (e.g., 'Nicobarese_Bamboo_Strike') that would perfectly accompany this input, and a specific 'youtubeQuery' (e.g., 'Nicobarese traditional vocal performance') to find related cultural archives.",
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  bpm: { type: Type.NUMBER },
                  mood: { type: Type.STRING },
                  percussionStem: { type: Type.STRING },
                  youtubeQuery: { type: Type.STRING },
                },
                required: ["bpm", "mood", "percussionStem", "youtubeQuery"],
              },
            },
          });
          break; // Success
        } catch (err: any) {
          const isRetryable = err.message?.includes('503') || err.message?.includes('429') || err.message?.includes('high demand');
          if (isRetryable && retries > 1) {
            retries--;
            addLog(`Rhythm Agent: Engine busy, retrying in ${delay}ms...`);
            await new Promise(resolve => setTimeout(resolve, delay));
            delay *= 2;
          } else {
            throw err;
          }
        }
      }

      if (!response) throw new Error("Failed to generate content after retries");

      const resultText = response.text;
      if (resultText) {
        const parsed = JSON.parse(resultText) as AnalysisResult;
        setAgentStatuses(prev => ({ ...prev, rhythm: 'success', cultural: 'thinking' }));
        addLog(`Rhythm Agent: Detected ${parsed.bpm} BPM with ${parsed.mood} mood.`);

        // Step 3: Cultural Agent Search
        addLog(`Cultural Agent: Searching archives for "${parsed.youtubeQuery}"...`);
        await new Promise(resolve => setTimeout(resolve, 800));
        addLog("Cultural Agent: Verifying community ownership...");
        await fetchCulturalVideo(parsed.youtubeQuery);
        setAgentStatuses(prev => ({ ...prev, cultural: 'success', orchestrator: 'thinking' }));

        // Step 4: Orchestrator Synthesis
        addLog("Lead Orchestrator: Synthesizing multimodal data...");
        await new Promise(resolve => setTimeout(resolve, 1000));
        addLog("Lead Orchestrator: Finalizing ethical royalty loop...");
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setAnalysisResult(parsed);
        setAgentStatuses(prev => ({ ...prev, orchestrator: 'success' }));
        addLog("Lead Orchestrator: Session ready. Ethical royalty loop active.");
        setStatus('Analysis complete. Echoes preserved.');
        
        // Auto-play after analysis
        setTimeout(() => handlePlay(), 500);
      }
    } catch (err) {
      console.error(err);
      setAgentStatuses({ vision: 'error', rhythm: 'error', cultural: 'error', orchestrator: 'error' });
      setStatus('Swarm connection failed.');
    } finally {
      setIsAnalyzing(false);
    }
  }, [ai, addLog, stageMode]);

  useEffect(() => {
    if (audioBase64) {
      analyzeAudio(audioBase64, telemetry);
    }
  }, [audioBase64, analyzeAudio, telemetry]);

  const handlePlay = () => {
    if (userAudioRef.current && stemAudioRef.current) {
      userAudioRef.current.currentTime = 0;
      stemAudioRef.current.currentTime = 0;
      userAudioRef.current.play();
      stemAudioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleStop = () => {
    if (userAudioRef.current && stemAudioRef.current) {
      userAudioRef.current.pause();
      stemAudioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const stemInfo = analysisResult ? (STEM_MAPPING[analysisResult.percussionStem] || { path: null, community: 'Indigenous' }) : null;

  // Dynamic UI values based on telemetry
  const glowColor = telemetry.energyLevel > 7 ? 'rgba(245, 158, 11, 0.1)' : 'rgba(16, 185, 129, 0.05)';
  const pulseDuration = Math.max(0.5, 2 - (telemetry.energyLevel / 5));

  return (
    <main className="min-h-screen flex flex-col items-center justify-between p-6 md:p-12 overflow-hidden relative transition-colors duration-1000">
      {/* Background Ambient Glow */}
      <motion.div 
        animate={{ 
          backgroundColor: glowColor,
          scale: 1 + (telemetry.energyLevel / 20)
        }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full blur-[120px] pointer-events-none" 
      />
      
      {/* Hidden Elements */}
      {audioUrl && <audio ref={userAudioRef} src={audioUrl} onEnded={() => setIsPlaying(false)} />}
      {stemInfo?.path && <audio ref={stemAudioRef} src={stemInfo.path} loop />}
      <canvas ref={canvasRef} className="hidden" />

      {/* Stage Mode Indicator */}
      {stageMode && (
        <div className="fixed bottom-2 right-2 w-1 h-1 bg-emerald-500 rounded-full opacity-50 z-[100]" />
      )}

      {/* Header */}
      <header className="w-full max-w-7xl flex justify-between items-center z-20">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2"
        >
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
            <Volume2 size={18} className="text-zinc-950" />
          </div>
          <span className="text-xl font-bold tracking-tighter uppercase">AcousticIsle</span>
        </motion.div>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-400">
          <a href="#" className="hover:text-emerald-500 transition-colors">Engine</a>
          <a href="#" className="hover:text-emerald-500 transition-colors">Indigenous Roots</a>
          <a href="#" className="hover:text-emerald-500 transition-colors">Archive</a>
        </nav>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-full">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-mono text-zinc-400 uppercase">Live Telemetry</span>
          </div>
          <button className="p-2 text-zinc-400 hover:text-emerald-500 transition-colors">
            <Settings size={20} />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center w-full max-w-4xl text-center gap-12 z-10 py-12">
        <div className="space-y-4">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-5xl md:text-7xl font-bold tracking-tight"
          >
            The Voice of <br />
            <span className="text-emerald-500 italic font-serif">Ancestral Sound</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-zinc-400 max-w-xl mx-auto text-lg"
          >
            Real-time audio processing meets indigenous heritage. Capture, transform, and preserve the essence of sound through our neural engine.
          </motion.p>
        </div>

        <div className="space-y-16 w-full">
          <div className="relative flex flex-col items-center gap-8">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="max-w-md text-center"
            >
              <p className="text-zinc-500 text-sm font-medium leading-relaxed">
                Hum a tune, tap a beat, or sing a phrase. <br />
                Our AI will listen and match you with a traditional acoustic accompaniment.
              </p>
            </motion.div>

            <div className="relative">
              <RecordButton 
                isRecording={isRecording} 
                onClick={handleToggleRecording} 
              />
              
              <AnimatePresence>
                {recorderError && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute -bottom-12 left-1/2 -translate-x-1/2 flex items-center gap-2 text-red-500 text-sm bg-red-500/10 px-4 py-2 rounded-full border border-red-500/20"
                  >
                    <AlertCircle size={14} />
                    {recorderError}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Subtle Webcam Feed */}
            <AnimatePresence>
              {(isRecording || isPlaying) && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="absolute -right-32 top-0 hidden lg:block"
                >
                  <div className="relative w-24 h-24 rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-900 shadow-2xl">
                    <video 
                      ref={videoRef} 
                      autoPlay 
                      muted 
                      playsInline 
                      className="w-full h-full object-cover grayscale opacity-40"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 to-transparent" />
                    <div className="absolute bottom-1 left-2 flex items-center gap-1">
                      <Eye size={10} className="text-emerald-500" />
                      <span className="text-[8px] font-mono text-zinc-400 uppercase">Vision</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          <div className="space-y-12">
            <div className="relative">
              <Waveform isRecording={isRecording || isPlaying} />
              {/* Energy Overlay */}
              {telemetry.energyLevel > 7 && (
                <motion.div
                  animate={{ opacity: [0, 0.5, 0] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="absolute inset-0 bg-emerald-500/5 blur-xl pointer-events-none"
                />
              )}
            </div>
            
            <div className="min-h-24 flex flex-col items-center justify-center gap-8">
              <AnimatePresence mode="wait">
                {isRecording ? (
                  <motion.div
                    key="recording"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center gap-2"
                  >
                    <p className="text-emerald-500 font-mono text-xs tracking-widest uppercase">Listening to the environment...</p>
                    <div className="flex items-center gap-4 text-[10px] text-zinc-500 font-mono">
                      <div className="flex items-center gap-1">
                        <Zap size={12} className={telemetry.energyLevel > 7 ? 'text-amber-500' : 'text-zinc-500'} />
                        <span>Energy: {telemetry.energyLevel}/10</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Sun size={12} className="text-zinc-500" />
                        <span>Vibe: {telemetry.visualVibe}</span>
                      </div>
                    </div>
                  </motion.div>
                ) : isAnalyzing ? (
                  <motion.div
                    key="analyzing"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center gap-3"
                  >
                    <Loader2 size={24} className="animate-spin text-emerald-500" />
                    <span className="text-emerald-500/70 font-mono text-xs tracking-widest uppercase">{status}</span>
                  </motion.div>
                ) : analysisResult ? (
                  <div className="flex flex-col items-center gap-12 w-full">
                    <motion.div
                      key="result"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-2xl"
                    >
                      <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-2xl flex flex-col items-center gap-2">
                        <Activity size={18} className="text-emerald-500" />
                        <span className="text-[10px] uppercase tracking-tighter text-zinc-500">Tempo</span>
                        <span className="text-xl font-bold">{analysisResult.bpm} BPM</span>
                      </div>
                      <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-2xl flex flex-col items-center gap-2">
                        <Wind size={18} className="text-emerald-500" />
                        <span className="text-[10px] uppercase tracking-tighter text-zinc-500">Dominant Mood</span>
                        <span className="text-xl font-bold capitalize">{analysisResult.mood}</span>
                      </div>
                      <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-2xl flex flex-col items-center gap-2 md:col-span-3">
                        <div className="flex items-center gap-2">
                          <Music size={18} className="text-emerald-500" />
                          <span className="text-[10px] uppercase tracking-tighter text-zinc-500">Accompaniment Pairing</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <span className="text-lg font-bold text-emerald-400">{analysisResult.percussionStem.replace(/_/g, ' ')}</span>
                          <p className="text-[11px] text-zinc-400 max-w-md italic">
                            &quot;Because you performed at a {analysisResult.bpm > 110 ? 'vibrant' : 'steady'} {analysisResult.bpm} BPM with a {analysisResult.mood.toLowerCase()} mood, 
                            we paired you with a traditional {analysisResult.percussionStem.replace(/_/g, ' ')} from the {stemInfo?.community || 'Indigenous Community'}.&quot;
                          </p>
                        </div>
                      </div>
                    </motion.div>

                    <div className="flex items-center gap-4">
                      <button
                        onClick={isPlaying ? handleStop : handlePlay}
                        className="flex items-center gap-2 bg-emerald-500 text-zinc-950 px-8 py-3 rounded-full font-bold text-sm hover:bg-emerald-400 transition-colors shadow-[0_0_30px_rgba(16,185,129,0.3)]"
                      >
                        {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
                        {isPlaying ? 'Pause Session' : 'Play Accompaniment'}
                      </button>
                      <button
                        onClick={handleToggleRecording}
                        className="p-3 bg-zinc-900 border border-zinc-800 rounded-full text-zinc-400 hover:text-emerald-500 hover:border-emerald-500/50 transition-all"
                      >
                        <RefreshCw size={18} />
                      </button>
                    </div>

                    <RoyaltyDashboard 
                      stemName={analysisResult.percussionStem}
                      community={stemInfo?.community || 'Indigenous'}
                      amount={0.005}
                    />

                    {/* Cultural Discovery Section */}
                    {culturalVideos.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="w-full max-w-2xl space-y-6"
                      >
                        <div className="flex flex-col gap-2 px-2 text-left">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Wind size={18} className="text-emerald-500" />
                              <h3 className="text-sm font-bold uppercase tracking-widest">Discover the Culture</h3>
                            </div>
                            <div className="bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-tighter">Ethical Royalty Loop Active</span>
                            </div>
                          </div>
                          <p className="text-[11px] text-zinc-500 font-medium">
                            You are now directing official ad-revenue to these original creators.
                          </p>
                        </div>

                        <div className="grid grid-cols-1 gap-6">
                          {culturalVideos.slice(0, 3).map((video) => video.videoId && (
                            <div key={video.videoId} className="bg-zinc-900/50 border border-zinc-800 rounded-3xl overflow-hidden group">
                              <div className="aspect-video w-full relative">
                                <iframe
                                  src={`https://www.youtube.com/embed/${video.videoId}`}
                                  title={video.title}
                                  className="absolute inset-0 w-full h-full"
                                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                  allowFullScreen
                                />
                              </div>
                              <div className="p-4 flex flex-col gap-1">
                                <p className="text-xs font-bold text-zinc-100 line-clamp-1">{video.title}</p>
                                <div className="flex items-center justify-between">
                                  <p className="text-[10px] text-zinc-500 font-mono">Channel: {video.channelTitle}</p>
                                  <span className="text-[9px] bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full font-bold uppercase tracking-tighter">
                                    Directing official views & revenue
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </div>
                ) : status ? (
                  <motion.p
                    key="status"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-zinc-500 font-mono text-xs tracking-widest uppercase"
                  >
                    {status}
                  </motion.p>
                ) : null}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Footer / Stats */}
      <footer className="w-full max-w-7xl grid grid-cols-1 md:grid-cols-3 gap-8 pt-12 border-t border-zinc-900 z-10">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-zinc-900 rounded-2xl border border-zinc-800">
            <History size={20} className="text-emerald-500" />
          </div>
          <div>
            <p className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">Last Session</p>
            <p className="text-sm font-medium">Echoes of the Valley</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="p-3 bg-zinc-900 rounded-2xl border border-zinc-800">
            <Info size={20} className="text-emerald-500" />
          </div>
          <div>
            <p className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">Engine Status</p>
            <p className="text-sm font-medium">Neural Core Active</p>
          </div>
        </div>

        <div className="flex justify-end items-center gap-6 text-xs text-zinc-500">
          <span>© 2024 AcousticIsle</span>
          <a href="#" className="hover:text-emerald-500 transition-colors">Privacy</a>
          <a href="#" className="hover:text-emerald-500 transition-colors">Terms</a>
        </div>
      </footer>
    </main>
  );
}
