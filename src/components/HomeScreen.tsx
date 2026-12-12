import {
  Clock,
  Coins,
  Gift,
  Map,
  Palette,
  Play,
  Settings,
  Sparkles,
  Target,
  User,
} from 'lucide-react';
import { motion } from 'motion/react';
import { WATER_PALETTES } from '../data/customization';
import type { GameMode, PlayerSaveData, ScreenId } from '../types/game';
import { Bottle3D } from './Bottle3D';
import { PlayerAvatar } from './PlayerAvatar';

interface HomeScreenProps {
  save: PlayerSaveData;
  selectedMode: GameMode;
  hasClaimableRewards: boolean;
  onSelectMode: (mode: GameMode) => void;
  onPlayCurrent: () => void;
  onNavigate: (screen: ScreenId) => void;
}

export function HomeScreen({
  save,
  selectedMode,
  hasClaimableRewards,
  onSelectMode,
  onPlayCurrent,
  onNavigate,
}: HomeScreenProps) {
  const swatches =
    WATER_PALETTES[save.equippedPalette]?.swatches || WATER_PALETTES.prism.swatches;

  const modeDescriptions: Record<GameMode, string> = {
    classic: 'Relaxed sorting with unlimited time and moves.',
    time: 'Beat the countdown timer for bonus crystal coins.',
    moves: 'Solve within a tight move limit for precision rewards.',
  };

  return (
    <div className="flex flex-col min-h-[100dvh] w-full max-w-5xl mx-auto px-4 sm:px-6 pt-4 pb-6 justify-between gap-5">
      {/* Top Bar */}
      <header className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="flex items-center gap-3 min-h-[48px] pr-3 py-1 rounded-2xl hover:bg-white/[0.06] transition-colors text-left"
        >
          <PlayerAvatar avatarId={save.avatarId} size="md" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate max-w-[140px]">
              {save.playerName}
            </p>
            <p className="text-xs text-violet-200/80 font-mono-nums">
              Level {save.highestUnlockedLevel}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('rewards')}
            aria-label="Coins and Rewards"
            className="flex items-center gap-2 min-h-[44px] px-3.5 rounded-2xl bg-white/[0.08] border border-white/15 hover:bg-white/[0.12] transition-colors"
          >
            <Coins size={17} className="text-amber-300 shrink-0" />
            <span className="font-mono-nums text-sm font-bold text-white">
              {save.coins}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('settings')}
            aria-label="Settings"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-2xl bg-white/[0.08] border border-white/15 hover:bg-white/[0.12] text-violet-100 transition-colors"
          >
            <Settings size={19} />
          </button>
        </div>
      </header>

      {/* Main Responsive Showcase + Action Deck */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center my-auto">
        {/* Hero Artwork & Brand Identity */}
        <section className="lg:col-span-6 flex flex-col items-center text-center pt-1">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col items-center"
          >
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-violet-100 via-white to-sky-200 bg-clip-text text-transparent drop-shadow-sm">
              BOTTLE SHINE
            </h1>
            <p className="mt-1.5 text-sm text-violet-200/80">
              Sort radiant layers into crystal clarity
            </p>
          </motion.div>

          {/* Animated 3D Glass Bottle Trio */}
          <div className="relative mt-5 mb-2 flex items-end justify-center gap-3 sm:gap-5 px-4 py-3">
            <div
              className="absolute inset-x-4 bottom-2 h-16 rounded-full pointer-events-none"
              style={{
                background:
                  'radial-gradient(ellipse, rgba(139,92,246,0.32) 0%, rgba(37,99,235,0.12) 55%, transparent 78%)',
                filter: 'blur(10px)',
              }}
            />
            <div className="animate-float-slow" style={{ animationDelay: '0s' }}>
              <Bottle3D
                layers={[1, 1, 5, 5]}
                swatches={swatches}
                skin={save.equippedSkin}
                effect={save.equippedEffect}
                highGraphics={save.settings.highGraphics}
                compact
              />
            </div>
            <div className="animate-float-slow" style={{ animationDelay: '0.6s' }}>
              <Bottle3D
                layers={[0, 0, 0, 0]}
                swatches={swatches}
                skin={save.equippedSkin}
                effect={save.equippedEffect}
                isComplete
                highGraphics={save.settings.highGraphics}
              />
            </div>
            <div className="animate-float-slow" style={{ animationDelay: '1.2s' }}>
              <Bottle3D
                layers={[2, 2, 4]}
                swatches={swatches}
                skin={save.equippedSkin}
                effect={save.equippedEffect}
                highGraphics={save.settings.highGraphics}
                compact
              />
            </div>
          </div>
        </section>

        {/* Controls, Game Modes & Navigation */}
        <section className="lg:col-span-6 flex flex-col gap-4 w-full max-w-md mx-auto lg:max-w-none">
          {/* Game Mode Selector */}
          <div className="p-3.5 rounded-3xl bg-white/[0.06] border border-white/12 backdrop-blur-md">
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-black/30">
              <button
                type="button"
                onClick={() => onSelectMode('classic')}
                className={`min-h-[44px] px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                  selectedMode === 'classic'
                    ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md'
                    : 'text-violet-200/75 hover:text-white'
                }`}
              >
                <Sparkles size={14} />
                <span>Classic</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectMode('time')}
                className={`min-h-[44px] px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                  selectedMode === 'time'
                    ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md'
                    : 'text-violet-200/75 hover:text-white'
                }`}
              >
                <Clock size={14} />
                <span>Timed</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectMode('moves')}
                className={`min-h-[44px] px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                  selectedMode === 'moves'
                    ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md'
                    : 'text-violet-200/75 hover:text-white'
                }`}
              >
                <Target size={14} />
                <span>Moves</span>
              </button>
            </div>
            <p className="mt-2.5 text-center text-xs text-violet-100/80">
              {modeDescriptions[selectedMode]}
            </p>
          </div>

          {/* Primary Play Button */}
          <button
            type="button"
            onClick={onPlayCurrent}
            className="relative overflow-hidden w-full min-h-[60px] rounded-2xl bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white font-display font-bold text-xl tracking-wide shadow-xl shadow-violet-950/60 border border-white/25 flex items-center justify-center gap-3 active:scale-[0.98] transition-transform"
          >
            <span className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer pointer-events-none" />
            <Play size={22} className="fill-white" />
            <span>Play Level {save.highestUnlockedLevel}</span>
          </button>

          {/* Secondary Navigation Grid */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onNavigate('map')}
              className="min-h-[62px] px-4 py-3 rounded-2xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/12 flex items-center gap-3 text-left transition-colors active:scale-[0.98]"
            >
              <div className="w-10 h-10 rounded-xl bg-violet-500/25 border border-violet-400/30 flex items-center justify-center text-violet-200 shrink-0">
                <Map size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">Level Map</p>
                <p className="text-xs text-violet-200/75 font-mono-nums truncate">
                  {save.stats.levelsCompletedCount} cleared
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('rewards')}
              className="relative min-h-[62px] px-4 py-3 rounded-2xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/12 flex items-center gap-3 text-left transition-colors active:scale-[0.98]"
            >
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-200 shrink-0">
                <Gift size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">Rewards</p>
                <p className="text-xs text-violet-200/75 truncate">
                  {hasClaimableRewards ? 'Ready to claim' : 'Daily & badges'}
                </p>
              </div>
              {hasClaimableRewards && (
                <span className="absolute top-2.5 right-2.5 px-1.5 py-0.5 rounded-md bg-amber-400 text-slate-950 text-[10px] font-bold">
                  NEW
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('customize')}
              className="min-h-[62px] px-4 py-3 rounded-2xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/12 flex items-center gap-3 text-left transition-colors active:scale-[0.98]"
            >
              <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-200 shrink-0">
                <Palette size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">Customize</p>
                <p className="text-xs text-violet-200/75 truncate">Skins & colors</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="min-h-[62px] px-4 py-3 rounded-2xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/12 flex items-center gap-3 text-left transition-colors active:scale-[0.98]"
            >
              <div className="w-10 h-10 rounded-xl bg-indigo-500/25 border border-indigo-400/30 flex items-center justify-center text-indigo-200 shrink-0">
                <User size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">Profile</p>
                <p className="text-xs text-violet-200/75 truncate">Stats & rank</p>
              </div>
            </button>
          </div>
        </section>
      </main>

      <footer className="text-center text-xs text-violet-200/50">
        Offline ready · Progress saved locally
      </footer>
    </div>
  );
}
