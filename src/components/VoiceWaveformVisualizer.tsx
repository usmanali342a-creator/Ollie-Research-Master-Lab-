import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Mic, Activity, Volume2, Sparkles } from "lucide-react";

interface VoiceWaveformVisualizerProps {
  isListening: boolean;
  barCount?: number;
  className?: string;
  showDetails?: boolean;
}

export const VoiceWaveformVisualizer: React.FC<VoiceWaveformVisualizerProps> = ({
  isListening,
  barCount = 20,
  className = "",
  showDetails = true,
}) => {
  const [audioLevels, setAudioLevels] = useState<number[]>(() =>
    Array(barCount).fill(12)
  );
  const [volumePercent, setVolumePercent] = useState<number>(0);
  const [isMicConnected, setIsMicConnected] = useState<boolean>(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isListening) {
      // Clean up audio context & media stream when listening stops
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        try {
          audioCtxRef.current.close();
        } catch (e) {}
        audioCtxRef.current = null;
      }
      setAudioLevels(Array(barCount).fill(12));
      setVolumePercent(0);
      setIsMicConnected(false);
      return;
    }

    let isSubscribed = true;

    async function initAudio() {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error("getUserMedia not supported");
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });

        if (!isSubscribed) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        mediaStreamRef.current = stream;
        const AudioCtx =
          window.AudioContext || (window as any).webkitAudioContext;
        const audioCtx = new AudioCtx();
        audioCtxRef.current = audioCtx;

        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 64; // Gives 32 frequency bins
        analyser.smoothingTimeConstant = 0.75;
        source.connect(analyser);
        analyserRef.current = analyser;

        setIsMicConnected(true);

        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const updateData = () => {
          if (!isSubscribed) return;
          analyser.getByteFrequencyData(dataArray);

          // Calculate average volume
          let sum = 0;
          for (let i = 0; i < bufferLength; i++) {
            sum += dataArray[i];
          }
          const avg = sum / bufferLength;
          const normVolume = Math.min(100, Math.round((avg / 128) * 100));
          setVolumePercent(normVolume);

          // Map frequency bins to barCount bars
          const levels: number[] = [];
          const step = bufferLength / barCount;

          for (let i = 0; i < barCount; i++) {
            const index = Math.floor(i * step);
            const val = dataArray[index] || 0;
            // Scale value to percentage (10% to 100%)
            const percent = Math.max(12, Math.min(100, (val / 255) * 100));
            levels.push(percent);
          }

          setAudioLevels(levels);
          animFrameRef.current = requestAnimationFrame(updateData);
        };

        animFrameRef.current = requestAnimationFrame(updateData);
      } catch (err) {
        console.warn("Real mic capture notice (falling back to simulated waveform):", err);
        if (!isSubscribed) return;
        setIsMicConnected(false);

        // Fallback simulation loop with natural speech wave modeling
        let phase = 0;
        const simulateLoop = () => {
          if (!isSubscribed) return;
          phase += 0.15;
          const simulated: number[] = [];
          let totalVol = 0;

          for (let i = 0; i < barCount; i++) {
            const distFromCenter = Math.abs(i - barCount / 2) / (barCount / 2);
            const bellEnvelope = Math.exp(-distFromCenter * 2);
            const wave1 = Math.sin(phase + i * 0.4) * 0.5 + 0.5;
            const wave2 = Math.cos(phase * 1.3 - i * 0.2) * 0.5 + 0.5;
            const noise = Math.random() * 0.25;

            const height = Math.max(
              12,
              Math.min(100, Math.round((wave1 * 0.6 + wave2 * 0.3 + noise) * bellEnvelope * 90 + 15))
            );
            simulated.push(height);
            totalVol += height;
          }

          setAudioLevels(simulated);
          setVolumePercent(Math.min(100, Math.round((totalVol / (barCount * 100)) * 120)));
          animFrameRef.current = requestAnimationFrame(simulateLoop);
        };

        animFrameRef.current = requestAnimationFrame(simulateLoop);
      }
    }

    initAudio();

    return () => {
      isSubscribed = false;
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        try {
          audioCtxRef.current.close();
        } catch (e) {}
      }
    };
  }, [isListening, barCount]);

  if (!isListening) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2 }}
        className={`flex items-center gap-2 px-3 py-1 bg-amber-500/10 border-2 border-amber-500/40 rounded-xl select-none overflow-hidden ${className}`}
      >
        {/* Live Status Badge */}
        <div className="flex items-center gap-1.5 shrink-0 bg-red-600 text-white font-mono text-[9px] font-black uppercase px-2 py-0.5 rounded-md border border-charcoal shadow-[1px_1px_0px_0px_var(--charcoal)] animate-pulse">
          <span className="w-1.5 h-1.5 rounded-full bg-yellow-300 animate-ping" />
          <Mic className="w-2.5 h-2.5" />
          <span>LIVE AUDIO</span>
        </div>

        {/* Real-time Frequency Waveform Bars */}
        <div className="flex items-end justify-between gap-[2px] h-6 flex-grow min-w-[100px] px-1 py-0.5 bg-charcoal/5 rounded-lg border border-charcoal/20">
          {audioLevels.map((level, idx) => {
            // Dynamic color gradient across bars
            let barBg = "bg-amber-400";
            if (level > 70) {
              barBg = "bg-red-500";
            } else if (level > 40) {
              barBg = "bg-amber-500";
            } else {
              barBg = "bg-yellow-400";
            }

            return (
              <div
                key={idx}
                className="flex-1 flex flex-col justify-end h-full items-center relative group"
              >
                <div
                  className={`w-full rounded-t-sm transition-all duration-75 ease-out border-t border-charcoal/30 ${barBg}`}
                  style={{
                    height: `${level}%`,
                    boxShadow: level > 60 ? "0 0 6px rgba(239, 68, 68, 0.6)" : "none",
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Audio Volume Level Meter & Mic Mode Indicator */}
        {showDetails && (
          <div className="hidden sm:flex items-center gap-1.5 shrink-0 font-mono text-[10px] font-bold text-charcoal bg-white/90 border border-charcoal/30 px-2 py-0.5 rounded-lg shadow-sm">
            <Volume2 className="w-3 h-3 text-amber-600" />
            <span>{volumePercent}%</span>
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isMicConnected ? "bg-emerald-500" : "bg-amber-500"
              }`}
              title={isMicConnected ? "Hardware mic streaming active" : "Audio synthesis wave fallback"}
            />
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
};

export default VoiceWaveformVisualizer;
