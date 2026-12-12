import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { GAMEPLAY_TIPS, WATER_PALETTES } from '../data/customization';
import type { PaletteId } from '../types/game';
import { Bottle3D } from './Bottle3D';

interface LoadingScreenProps {
  paletteId: PaletteId;
  onFinish: () => void;
}

export function LoadingScreen({ paletteId, onFinish }: LoadingScreenProps) {
  const [progress, setProgress] = useState(15);
  const [tipIndex] = useState(() => Math.floor(Math.random() * GAMEPLAY_TIPS.length));
  const swatches = WATER_PALETTES[paletteId]?.swatches || WATER_PALETTES.prism.swatches;

  useEffect(() => {
    const start = Date.now();
    const duration = 1150;
    const timer = window.setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round(15 + (elapsed / duration) * 85));
      setProgress(pct);
      if (pct >= 100) {
        window.clearInterval(timer);
        window.setTimeout(onFinish, 180);
      }
    }, 45);
    return () => window.clearInterval(timer);
  }, [onFinish]);

  const filledLayers =
    progress < 35 ? [0] : progress < 60 ? [0, 1] : progress < 85 ? [0, 1, 2] : [0, 1, 2, 5];

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-between px-6 py-12 bg-gradient-to-b from-[#0E0722] via-[#1B1042] to-[#0B1738] text-white">
      <div className="h-4" />

      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35 }}
        className="flex flex-col items-center text-center max-w-sm"
      >
        <div className="mb-6 animate-float-slow">
          <Bottle3D
            layers={filledLayers}
            swatches={swatches}
            skin="crystal"
            effect="bubbles"
            isSelected={progress >= 95}
          />
        </div>

        <h1 className="font-display text-4xl font-extrabold tracking-tight bg-gradient-to-r from-violet-200 via-white to-sky-200 bg-clip-text text-transparent">
          BOTTLE SHINE
        </h1>
        <p className="mt-1.5 text-sm text-violet-200/75">
          Crystal Water Sort Puzzle
        </p>

        <div className="w-60 h-2 mt-7 rounded-full bg-white/10 overflow-hidden border border-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 via-indigo-400 to-sky-400 transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="mt-2 text-xs font-mono-nums text-violet-200/70">
          {progress}%
        </span>
      </motion.div>

      <div className="w-full max-w-md flex flex-col items-center gap-4 text-center">
        <div className="px-4 py-3 rounded-2xl bg-white/[0.06] border border-white/10">
          <p className="text-xs font-semibold text-sky-300 mb-0.5">Tip</p>
          <p className="text-xs sm:text-sm text-violet-100/90 leading-relaxed">
            {GAMEPLAY_TIPS[tipIndex]}
          </p>
        </div>
        <button
          type="button"
          onClick={onFinish}
          className="text-xs text-violet-200/70 hover:text-white py-2 px-4 min-h-[44px]"
        >
          Tap to skip
        </button>
      </div>
    </div>
  );
}
