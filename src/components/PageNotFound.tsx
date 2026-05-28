import React from "react";
import { AlertCircle, HelpCircle, ArrowLeft, Home, Sparkles } from "lucide-react";

interface PageNotFoundProps {
  invalidPath: string;
  onGoBack: () => void;
}

export default function PageNotFound({ invalidPath, onGoBack }: PageNotFoundProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 py-12 text-center animate-in fade-in slide-in-from-bottom-5 duration-300">
      
      {/* Decorative Illustrated Card */}
      <div className="bg-white rounded-3xl border border-gray-100 p-8 md:p-12 shadow-md max-w-lg w-full relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-2 bg-amber-500"></div>
        
        {/* Animated Badge Graphic */}
        <div className="mx-auto w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mb-6 shadow-2xs border border-amber-100/50 relative">
          <AlertCircle className="h-8 w-8 animate-bounce mt-1" />
          <span className="absolute -top-1 -right-1 block h-3 w-3 rounded-full bg-red-400 ring-2 ring-white"></span>
        </div>

        {/* Headline Typography */}
        <h1 className="text-4xl font-extrabold tracking-tight text-gray-950">404</h1>
        <h2 className="text-lg font-bold text-gray-800 mt-2">Halaman Tidak Ditemukan!</h2>
        
        {/* Narrative Details */}
        <p className="text-xs text-gray-500 mt-4 leading-relaxed">
          Koneksi routing Vercel Anda berjalan sukses, namun jalur alamat <code className="px-2 py-1 bg-red-50 text-red-650 font-mono text-[10px] rounded-lg font-bold break-all">{invalidPath}</code> yang Anda cari tidak didaftarkan di kluster topologi peternakan regional kami.
        </p>

        {/* Metadata audit tracer */}
        <div className="mt-6 p-3 bg-gray-50 rounded-2xl border border-gray-150 text-[10px] text-gray-400 font-mono flex items-center justify-center gap-1.5">
          <Sparkles className="h-3 w-3 text-emerald-600" />
          <span>Vercel Deploy Rewrites: ACTIVE (Fallback to SPA)</span>
        </div>

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row gap-3 mt-8 justify-center">
          <button
            onClick={onGoBack}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-950 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer focus:scale-98"
          >
            <Home className="h-3.5 w-3.5" />
            Kembali ke Beranda
          </button>
          
          <button
            onClick={() => window.history.back()}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-white hover:bg-gray-50 text-gray-600 border border-gray-150 rounded-xl text-xs font-bold transition-all cursor-pointer focus:scale-98"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali Sebelumnya
          </button>
        </div>
      </div>

      {/* Basic system specifications */}
      <p className="mt-6 text-[10px] text-gray-400 font-mono tracking-wider uppercase">
        FarmConnect Cluster Proxy Terminal • Term-14
      </p>
    </div>
  );
}
