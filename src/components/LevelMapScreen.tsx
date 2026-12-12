import { useState } from 'react';
import { ArrowLeft, Check, Lock, Play, Star } from 'lucide-react';
import { WORLDS } from '../data/customization';
import type { GameMode, PlayerSaveData } from '../types/game';
import { getWorldForLevel } from '../utils/levelGenerator';

interface LevelMapScreenProps {
  save: PlayerSaveData;
  selectedMode: GameMode;
  onBack: () => void;
  onPlayLevel: (level: number) => void;
}

export function LevelMapScreen({
  save,
  selectedMode,
  onBack,
  onPlayLevel,
}: LevelMapScreenProps) {
  const activeWorld = getWorldForLevel(save.highestUnlockedLevel);
  const [selectedWorldId, setSelectedWorldId] = useState(activeWorld.id);

  const world = WORLDS.find((w) => w.id === selectedWorldId) || WORLDS[0];
  const worldLocked = save.highestUnlockedLevel < world.unlockRequirementLevel;

  const levelsInWorld = Array.from(
    { length: world.endLevel - world.startLevel + 1 },
    (_, i) => world.startLevel + i
  );

  const totalStars = Object.values(save.levelProgress).reduce(
    (sum, p) => sum + (p.stars || 0),
    0
  );

  return (
    <div className="flex flex-col min-h-[100dvh] w-full max-w-4xl mx-auto px-4 sm:px-6 pt-4 pb-8 gap-5">
      {/* Header */}
      <header className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-2xl bg-white/[0.08] border border-white/15 hover:bg-white/[0.14] text-white"
        >
          <ArrowLeft size={19} />
        </button>

        <div className="text-center">
          <h1 className="font-display text-xl font-bold text-white">Level Map</h1>
          <p className="text-xs text-violet-200/75 font-mono-nums">
            10 Worlds · 500 Levels · {totalStars} ★
          </p>
        </div>

        <div className="min-w-[44px] text-right font-mono-nums text-xs text-violet-200">
          Lv.{save.highestUnlockedLevel}
        </div>
      </header>

      {/* World Selector Strip */}
      <div className="flex gap-2.5 overflow-x-auto pb-2 snap-x">
        {WORLDS.map((w) => {
          const isUnlocked = save.highestUnlockedLevel >= w.unlockRequirementLevel;
          const isSelected = w.id === selectedWorldId;
          return (
            <button
              key={w.id}
              type="button"
              onClick={() => setSelectedWorldId(w.id)}
              className={`snap-start shrink-0 min-h-[58px] px-4 py-2.5 rounded-2xl border text-left transition-all ${
                isSelected
                  ? 'border-white/50 shadow-lg'
                  : 'bg-white/[0.05] border-white/10 hover:bg-white/[0.09]'
              }`}
              style={
                isSelected
                  ? {
                      background: `linear-gradient(135deg, ${w.accentFrom}, ${w.accentTo})`,
                    }
                  : undefined
              }
            >
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-mono-nums text-white/80">
                  World {w.id}
                </span>
                {!isUnlocked && <Lock size={11} className="text-white/70" />}
              </div>
              <p className="text-sm font-semibold text-white whitespace-nowrap">
                {w.name}
              </p>
            </button>
          );
        })}
      </div>

      {/* World Banner */}
      <div
        className="p-4 sm:p-5 rounded-3xl border border-white/15 flex items-center justify-between gap-4"
        style={{
          background: `linear-gradient(135deg, ${world.accentFrom}44, ${world.accentTo}33)`,
        }}
      >
        <div>
          <p className="text-xs font-medium text-violet-200">
            World {world.id} · Levels {world.startLevel}–{world.endLevel}
          </p>
          <h2 className="font-display text-2xl font-bold text-white mt-0.5">
            {world.name}
          </h2>
          <p className="text-xs sm:text-sm text-violet-100/80 mt-0.5">
            {world.subtitle}
          </p>
        </div>

        {!worldLocked && (
          <button
            type="button"
            onClick={() =>
              onPlayLevel(
                Math.min(
                  world.endLevel,
                  Math.max(world.startLevel, save.highestUnlockedLevel)
                )
              )
            }
            className="shrink-0 min-h-[46px] px-4 rounded-2xl bg-white text-slate-950 font-semibold text-xs sm:text-sm flex items-center gap-1.5 shadow-lg active:scale-95 transition-transform"
          >
            <Play size={15} className="fill-slate-950" />
            <span>Play ({selectedMode})</span>
          </button>
        )}
      </div>

      {worldLocked && (
        <div className="p-4 rounded-2xl bg-white/[0.06] border border-white/10 text-center text-sm text-violet-200">
          Complete Level {world.unlockRequirementLevel - 1} to unlock {world.name}.
        </div>
      )}

      {/* Level Nodes Grid */}
      <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-3">
        {levelsInWorld.map((lvl) => {
          const unlocked = lvl <= save.highestUnlockedLevel;
          const progress = save.levelProgress[lvl];
          const isCurrent = lvl === save.highestUnlockedLevel;

          return (
            <button
              key={lvl}
              type="button"
              disabled={!unlocked}
              onClick={() => onPlayLevel(lvl)}
              className={`relative min-h-[76px] p-2.5 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all ${
                isCurrent
                  ? 'bg-gradient-to-b from-violet-600 to-blue-600 border-white/60 shadow-lg shadow-violet-900/50 scale-[1.03]'
                  : unlocked
                  ? 'bg-white/[0.08] hover:bg-white/[0.14] border-white/15 active:scale-95'
                  : 'bg-black/25 border-white/5 opacity-55 cursor-not-allowed'
              }`}
            >
              {progress?.completed && !isCurrent && (
                <span className="absolute top-1.5 right-1.5 text-emerald-300">
                  <Check size={12} />
                </span>
              )}

              {unlocked ? (
                <>
                  <span className="font-mono-nums text-lg font-bold text-white">
                    {lvl}
                  </span>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        size={11}
                        className={
                          s <= (progress?.stars || 0)
                            ? 'text-amber-300 fill-amber-300'
                            : 'text-white/25'
                        }
                      />
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <Lock size={15} className="text-violet-200/60" />
                  <span className="font-mono-nums text-xs text-violet-200/60">
                    {lvl}
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
