import React, { useState, useEffect } from "react";
import { Server, Compass, Wifi, Sparkles, Database } from "lucide-react";

interface LoadingScreenProps {
  message?: string;
}

export default function LoadingScreen({ message }: LoadingScreenProps) {
  const [stages, setStages] = useState([
    "Memeriksa jaringan kluster terdistribusi...",
    "Memvalidasi sertifikat otorisasi token JWT...",
    "Mengunduh database replikasi multi-node...",
    "Sinkronisasi Anti-Entropy Gossip selesai..."
  ]);
  const [currentStageIndex, setCurrentStageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStageIndex((prev) => (prev < stages.length - 1 ? prev + 1 : prev));
    }, 1200);
    return () => clearInterval(interval);
  }, [stages.length]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 py-16 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl border border-gray-100 p-8 md:p-12 shadow-sm max-w-sm w-full text-center relative overflow-hidden">
        {/* Progress header accent */}
        <div className="absolute top-0 left-0 h-1 bg-emerald-600 animate-pulse" style={{ width: "100%" }}></div>

        {/* Central Pulse Indicator */}
        <div className="relative mx-auto w-20 h-20 flex items-center justify-center mb-6">
          <div className="absolute inset-0 rounded-full bg-emerald-100/40 animate-ping duration-1000"></div>
          <div className="absolute inset-2 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center shadow-xs">
            <Server className="h-7 w-7 text-emerald-600 animate-spin" />
          </div>
        </div>

        {/* Headline text */}
        <h3 className="text-sm font-extrabold text-gray-950 uppercase tracking-widest flex items-center justify-center gap-1.5">
          <Sparkles className="h-4 w-4 text-emerald-600 animate-pulse" />
          MEMUAT DATA...
        </h3>

        {/* Micro copy updates */}
        <p className="text-xs text-gray-400 mt-3 font-medium min-h-[1.5rem]">
          {message || stages[currentStageIndex]}
        </p>

        {/* Dynamic micro meter bar */}
        <div className="w-full bg-gray-50 h-1 border border-gray-100 rounded-full mt-6 overflow-hidden">
          <div 
            className="bg-emerald-600 h-full rounded-full transition-all duration-500"
            style={{ width: `${((currentStageIndex + 1) / stages.length) * 100}%` }}
          ></div>
        </div>

        {/* Network status logs bar */}
        <div className="mt-6 flex items-center justify-center gap-1.5 text-[9px] text-gray-400 font-mono">
          <Wifi className="h-3 w-3 text-emerald-600" />
          <span>Status: HANDSHAKING OVER TUNNEL PORT 3000</span>
        </div>
      </div>
    </div>
  );
}
