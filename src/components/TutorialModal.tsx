import { useState } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import { WATER_PALETTES } from '../data/customization';
import type { PaletteId } from '../types/game';
import { Bottle3D } from './Bottle3D';

interface TutorialModalProps {
  paletteId: PaletteId;
  onClose: () => void;
}

export function TutorialModal({ paletteId, onClose }: TutorialModalProps) {
  const [step, setStep] = useState(0);
  const swatches = WATER_PALETTES[paletteId]?.swatches || WATER_PALETTES.prism.swatches;

  const steps = [
    {
      title: 'Select & Pour',
      description:
        'Tap any bottle to lift its top liquid layer, then tap a second bottle to pour into it.',
      leftBottle: [0, 1, 0],
      rightBottle: [1],
      leftSelected: true,
      rightComplete: false,
    },
    {
      title: 'Match Top Colors',
      description:
        'You can only pour onto an identical top color or into an empty bottle with enough room.',
      leftBottle: [0, 1],
      rightBottle: [1, 1],
      leftSelected: false,
      rightComplete: false,
    },
    {
      title: 'Seal Every Crystal',
      description:
        'Fill each bottle with 4 matching layers to seal it. Sort every color to clear the level!',
      leftBottle: [0, 0, 0, 0],
      rightBottle: [1, 1, 1, 1],
      leftSelected: false,
      rightComplete: true,
    },
  ];

  const current = steps[step];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="How to Play Bottle Shine"
    >
      <div className="w-full max-w-md rounded-3xl bg-[#160E35] border border-white/15 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <span className="text-xs font-medium text-violet-300">
            How to Play · Step {step + 1} of {steps.length}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-3 rounded-xl text-xs font-semibold text-violet-200 hover:text-white hover:bg-white/10 flex items-center gap-1 transition-colors"
          >
            <span>Skip</span>
            <X size={15} />
          </button>
        </div>

        <div className="px-6 py-4 flex flex-col items-center text-center">
          <div className="flex items-end justify-center gap-6 py-4 px-6 rounded-2xl bg-black/25 border border-white/10 w-full">
            <Bottle3D
              layers={current.leftBottle}
              swatches={swatches}
              skin="crystal"
              effect="bubbles"
              isSelected={current.leftSelected}
              isComplete={step === 2}
              compact
            />
            <ArrowRight size={22} className="text-violet-300 mb-14 shrink-0" />
            <Bottle3D
              layers={current.rightBottle}
              swatches={swatches}
              skin="crystal"
              effect="bubbles"
              isComplete={current.rightComplete}
              compact
            />
          </div>

          <h2 className="mt-5 font-display text-2xl font-bold text-white">
            {current.title}
          </h2>
          <p className="mt-2 text-sm text-violet-100/80 leading-relaxed max-w-xs">
            {current.description}
          </p>

          <div className="flex items-center gap-2 mt-5">
            {steps.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Step ${idx + 1}`}
                onClick={() => setStep(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === step ? 'w-7 bg-violet-400' : 'w-2 bg-white/25'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="px-6 pb-6 pt-2 flex items-center gap-3">
          {step < steps.length - 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 font-semibold text-white flex items-center justify-center gap-2 shadow-lg shadow-violet-900/40 active:scale-[0.98] transition-transform"
            >
              <span>Next</span>
              <ArrowRight size={18} />
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-violet-600 to-sky-500 hover:from-violet-500 hover:to-sky-400 font-semibold text-white flex items-center justify-center gap-2 shadow-lg shadow-violet-900/40 active:scale-[0.98] transition-transform"
            >
              <Check size={18} />
              <span>Start Playing</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
