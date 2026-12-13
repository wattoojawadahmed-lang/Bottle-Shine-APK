
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  Coins,
  HelpCircle,
  Lightbulb,
  Map,
  Plus,
  RotateCcw,
  Star,
  Target,
  Undo2,
} from 'lucide-react';
import { motion } from 'motion/react';
import { WATER_PALETTES } from '../data/customization';
import type { GameMode, PlayerSaveData } from '../types/game';
import { soundEngine } from '../utils/audio';
import {
  applyPour,
  BOTTLE_CAPACITY,
  canPour,
  cloneBottles,
  getHintMove,
  getLevelConfig,
  getWorldForLevel,
  isBottleComplete,
  isLevelSolved,
} from '../utils/levelGenerator';
import { Bottle3D } from './Bottle3D';

export const HINT_COST = 25;
export const EXTRA_BOTTLE_COST = 50;

interface PourAnimationState {
  fromIdx: number;
  toIdx: number;
  color: number;
  count: number;
  tiltDirection: 'left' | 'right';
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

interface GameScreenProps {
  levelNumber: number;
  mode: GameMode;
  save: PlayerSaveData;
  onExit: () => void;
  onOpenMap: () => void;
  onOpenTutorial: () => void;
  onChangeMode: (mode: GameMode) => void;
  onNextLevel: (nextLevel: number) => void;
  onSpendCoins: (amount: number, label: string) => boolean;
  onRecordPour: () => void;
  onRecordHint: () => void;
  onWatchRewardedHint: () => Promise<boolean>;
  onRecordExtraBottle: () => void;
  onLevelComplete: (payload: {
    level: number;
    mode: GameMode;
    moves: number;
    elapsedSeconds: number;
    stars: number;
    coinsEarned: number;
  }) => void;
}

export function GameScreen({
  levelNumber,
  mode,
  save,
  onExit,
  onOpenMap,
  onOpenTutorial,
  onChangeMode,
  onNextLevel,
  onSpendCoins,
  onRecordPour,
  onRecordHint,
  onWatchRewardedHint,
  onRecordExtraBottle,
  onLevelComplete,
}: GameScreenProps) {
  const levelConfig = useMemo(() => getLevelConfig(levelNumber), [levelNumber]);
  const world = useMemo(() => getWorldForLevel(levelNumber), [levelNumber]);
  const swatches =
    WATER_PALETTES[save.equippedPalette]?.swatches || WATER_PALETTES.prism.swatches;

  const [bottles, setBottles] = useState<number[][]>(() =>
    cloneBottles(levelConfig.initialBottles)
  );
  const [history, setHistory] = useState<number[][][]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [movesCount, setMovesCount] = useState(0);
  const [extraBottlesAdded, setExtraBottlesAdded] = useState(0);
  const [hintPair, setHintPair] = useState<{ from: number; to: number } | null>(null);
  const [invalidIdx, setInvalidIdx] = useState<number | null>(null);
  const [pouring, setPouring] = useState<PourAnimationState | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [rewardedHintLoading, setRewardedHintLoading] = useState(false);

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timeLeft, setTimeLeft] = useState(levelConfig.timeLimitSeconds);
  const [status, setStatus] = useState<'playing' | 'won' | 'failed'>('playing');
  const [failReason, setFailReason] = useState<'time' | 'moves' | null>(null);
  const [winSummary, setWinSummary] = useState<{
    stars: number;
    coinsEarned: number;
  } | null>(null);

  const arenaRef = useRef<HTMLDivElement | null>(null);
  const bottleRefs = useRef<(HTMLDivElement | null)[]>([]);
  const toastTimeoutRef = useRef<number | null>(null);
  const pourTimeoutRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimeoutRef.current !== null) {
      window.clearTimeout(toastTimeoutRef.current);
    }
    toastTimeoutRef.current = window.setTimeout(() => setToastMsg(null), 2200);
  }, []);

  const resetBoard = useCallback(() => {
    if (pourTimeoutRef.current !== null) {
      window.clearTimeout(pourTimeoutRef.current);
      pourTimeoutRef.current = null;
    }
    setBottles(cloneBottles(levelConfig.initialBottles));
    setHistory([]);
    setSelectedIdx(null);
    setMovesCount(0);
    setExtraBottlesAdded(0);
    setHintPair(null);
    setInvalidIdx(null);
    setPouring(null);
    setElapsedSeconds(0);
    setTimeLeft(levelConfig.timeLimitSeconds);
    setStatus('playing');
    setFailReason(null);
    setWinSummary(null);
    setRewardedHintLoading(false);
  }, [levelConfig]);

  // Reset whenever level or mode changes
  useEffect(() => {
    resetBoard();
  }, [resetBoard, mode]);

  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current !== null) window.clearTimeout(toastTimeoutRef.current);
      if (pourTimeoutRef.current !== null) window.clearTimeout(pourTimeoutRef.current);
    };
  }, []);

  // Timer loop
  useEffect(() => {
    if (status !== 'playing') return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      if (mode === 'time') {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setStatus('failed');
            setFailReason('time');
            soundEngine.playError(save.settings);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [status, mode, save.settings]);

  const executePour = useCallback(
    (fromIdx: number, toIdx: number) => {
      const check = canPour(bottles, fromIdx, toIdx, BOTTLE_CAPACITY);
      if (!check.valid) {
        soundEngine.playError(save.settings);
        setInvalidIdx(toIdx);
        setSelectedIdx(null);
        window.setTimeout(() => setInvalidIdx(null), 380);
        return;
      }

      const arenaRect = arenaRef.current?.getBoundingClientRect();
      const fromRect = bottleRefs.current[fromIdx]?.getBoundingClientRect();
      const toRect = bottleRefs.current[toIdx]?.getBoundingClientRect();

      let startX = 120;
      let startY = 80;
      let endX = 220;
      let endY = 100;
      let tiltDirection: 'left' | 'right' = toIdx > fromIdx ? 'right' : 'left';

      if (arenaRect && fromRect && toRect) {
        const fromCenterX = fromRect.left - arenaRect.left + fromRect.width / 2;
        const toCenterX = toRect.left - arenaRect.left + toRect.width / 2;
        tiltDirection = toCenterX >= fromCenterX ? 'right' : 'left';
        startX = fromCenterX + (tiltDirection === 'right' ? 14 : -14);
        startY = fromRect.top - arenaRect.top + 16;
        endX = toCenterX;
        endY = toRect.top - arenaRect.top + 28;
      }

      const prevSnapshot = cloneBottles(bottles);
      const { next, move } = applyPour(bottles, fromIdx, toIdx, BOTTLE_CAPACITY);
      if (!move) return;

      soundEngine.playPour(save.settings, move.count);
      setSelectedIdx(null);
      setHintPair(null);
      setPouring({
        fromIdx,
        toIdx,
        color: move.color,
        count: move.count,
        tiltDirection,
        startX,
        startY,
        endX,
        endY,
      });

      const nextMoves = movesCount + 1;
      setHistory((prev) => [...prev, prevSnapshot]);
      setMovesCount(nextMoves);
      onRecordPour();

      pourTimeoutRef.current = window.setTimeout(() => {
        setBottles(next);
        setPouring(null);

        if (isBottleComplete(next[toIdx], BOTTLE_CAPACITY)) {
          soundEngine.playBottleComplete(save.settings);
        }

        if (isLevelSolved(next, BOTTLE_CAPACITY)) {
          const stars =
            nextMoves <= levelConfig.optimalMoves + 2
              ? 3
              : nextMoves <= levelConfig.optimalMoves + 6
              ? 2
              : 1;
          const modeBonus = mode === 'time' ? 20 : mode === 'moves' ? 25 : 0;
          const starBonus = stars === 3 ? 15 : stars === 2 ? 5 : 0;
          const coinsEarned = levelConfig.baseCoins + modeBonus + starBonus;

          setStatus('won');
          setWinSummary({ stars, coinsEarned });
          soundEngine.playWin(save.settings);
          onLevelComplete({
            level: levelConfig.level,
            mode,
            moves: nextMoves,
            elapsedSeconds,
            stars,
            coinsEarned,
          });
        } else if (mode === 'moves' && nextMoves >= levelConfig.moveLimit) {
          setStatus('failed');
          setFailReason('moves');
          soundEngine.playError(save.settings);
        }
      }, 280);
    },
    [
      bottles,
      elapsedSeconds,
      levelConfig,
      mode,
      movesCount,
      onLevelComplete,
      onRecordPour,
      save.settings,
    ]
  );

  const handleBottleClick = (idx: number) => {
    if (status !== 'playing' || pouring) return;

    if (selectedIdx === null) {
      if (bottles[idx].length === 0) {
        soundEngine.playTap(save.settings);
        showToast('Select a bottle with liquid first');
        return;
      }
      if (isBottleComplete(bottles[idx], BOTTLE_CAPACITY)) {
        soundEngine.playTap(save.settings);
        showToast('This crystal bottle is already sealed');
        return;
      }
      soundEngine.playSelect(save.settings);
      setSelectedIdx(idx);
      return;
    }

    if (selectedIdx === idx) {
      soundEngine.playTap(save.settings);
      setSelectedIdx(null);
      return;
    }

    executePour(selectedIdx, idx);
  };

  const handleUndo = () => {
    if (status !== 'playing' || pouring || history.length === 0) return;
    soundEngine.playTap(save.settings);
    const previous = history[history.length - 1];
    setBottles(previous);
    setHistory((prev) => prev.slice(0, -1));
    setMovesCount((m) => Math.max(0, m - 1));
    setSelectedIdx(null);
    setHintPair(null);
  };

  const handleHint = () => {
    if (status !== 'playing' || pouring) return;

    if (hintPair) {
      executePour(hintPair.from, hintPair.to);
      return;
    }

    const move = getHintMove(bottles);
    if (!move) {
      showToast('No helpful moves left — try Undo or Extra Bottle');
      soundEngine.playError(save.settings);
      return;
    }

    if (!onSpendCoins(HINT_COST, `Hint on Level ${levelNumber}`)) {
      soundEngine.playError(save.settings);
      showToast(`Need ${HINT_COST} coins for a Hint`);
      return;
    }

    soundEngine.playCoin(save.settings);
    onRecordHint();
    setSelectedIdx(move.from);
    setHintPair({ from: move.from, to: move.to });
    showToast('Tap the highlighted target bottle or Hint again to pour');
  };

  // Watch an ad to receive one free Hint
  const handleRewardedHint = async () => {
    if (
      status !== 'playing' ||
      pouring ||
      hintPair ||
      rewardedHintLoading
    ) return;

    const move = getHintMove(bottles);

    if (!move) {
      showToast('No helpful moves left — try Undo or Extra Bottle');
      soundEngine.playError(save.settings);
      return;
    }

    setRewardedHintLoading(true);

    try {
      const rewarded = await onWatchRewardedHint();

      if (!rewarded) {
        showToast('Ad not completed. No free Hint awarded.');
        return;
      }

      soundEngine.playCoin(save.settings);
      onRecordHint();
      setSelectedIdx(move.from);
      setHintPair({ from: move.from, to: move.to });
      showToast('Free Hint unlocked!');
    } catch (error) {
      console.error('Rewarded Hint failed:', error);
      showToast('Ad unavailable. Please try again.');
    } finally {
      setRewardedHintLoading(false);
    }
  };

  const handleExtraBottle = () => {
    if (status !== 'playing' || pouring) return;

    if (extraBottlesAdded >= 2) {
      showToast('Maximum 2 extra bottles per level');
      return;
    }

    if (!onSpendCoins(EXTRA_BOTTLE_COST, `Extra Bottle on Level ${levelNumber}`)) {
      soundEngine.playError(save.settings);
      showToast(`Need ${EXTRA_BOTTLE_COST} coins for an Extra Bottle`);
      return;
    }

    soundEngine.playBottleComplete(save.settings);
    onRecordExtraBottle();
    setBottles((prev) => [...prev, []]);
    setExtraBottlesAdded((c) => c + 1);
    showToast('Added a spare crystal bottle');
  };

  const handleRestart = () => {
    soundEngine.playTap(save.settings);
    resetBoard();
  };

  const compactLayout = bottles.length >= 8;
  const movesLeft = Math.max(0, levelConfig.moveLimit - movesCount);
  const pouringSwatch = pouring ? swatches[pouring.color] || swatches[0] : null;

  return (
    <div className="flex flex-col min-h-[100dvh] w-full max-w-4xl mx-auto px-3 sm:px-6 pt-3 pb-5 justify-between gap-2">
      {/* Compact Top HUD */}
      <header className="flex items-center justify-between gap-2 min-h-[52px]">
        <button
          type="button"
          onClick={onExit}
          aria-label="Back to Home"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-2xl bg-white/[0.08] border border-white/15 hover:bg-white/[0.14] text-white transition-colors"
        >
          <ArrowLeft size={19} />
        </button>

        <div className="flex flex-col items-center text-center min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-base sm:text-lg text-white whitespace-nowrap">
              Level {levelNumber}
            </span>
            <span className="text-xs text-violet-200/70 hidden sm:inline">
              · {world.name}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono-nums text-violet-200/85">
            {mode === 'classic' && <span>Moves: {movesCount}</span>}
            {mode === 'time' && (
              <span
                className={`flex items-center gap-1 font-bold ${
                  timeLeft <= 12 ? 'text-rose-300' : 'text-sky-200'
                }`}
              >
                <Clock size={12} />
                {timeLeft}s
              </span>
            )}
            {mode === 'moves' && (
              <span
                className={`flex items-center gap-1 font-bold ${
                  movesLeft <= 3 ? 'text-rose-300' : 'text-amber-200'
                }`}
              >
                <Target size={12} />
                {movesLeft} left
              </span>
            )}
            <span aria-hidden="true">·</span>
            <span className="capitalize">{mode}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1.5 min-h-[44px] px-3 rounded-2xl bg-white/[0.08] border border-white/15">
            <Coins size={15} className="text-amber-300 shrink-0" />
            <span className="font-mono-nums text-xs sm:text-sm font-bold text-white">
              {save.coins}
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenTutorial}
            aria-label="How to play"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-2xl bg-white/[0.08] border border-white/15 hover:bg-white/[0.14] text-violet-100 transition-colors"
          >
            <HelpCircle size={18} />
          </button>
        </div>
      </header>

      {/* Inline Toast Feedback */}
      <div className="h-7 flex items-center justify-center">
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="px-3.5 py-1 rounded-xl bg-black/45 border border-white/15 text-xs font-medium text-violet-100 shadow-lg"
          >
            {toastMsg}
          </motion.div>
        )}
      </div>

      {/* Main Bottle Arena */}
      <main
        ref={arenaRef}
        className="relative flex-1 flex items-center justify-center py-2"
      >
        <div
          className={`flex flex-wrap items-end justify-center w-full ${
            compactLayout
              ? 'gap-x-2.5 gap-y-5 sm:gap-x-5 sm:gap-y-7 max-w-2xl'
              : 'gap-x-3.5 gap-y-6 sm:gap-x-6 sm:gap-y-8 max-w-xl'
          }`}
        >
          {bottles.map((layers, idx) => {
            const complete = isBottleComplete(layers, BOTTLE_CAPACITY);
            const pourTilt =
              pouring && pouring.fromIdx === idx ? pouring.tiltDirection : null;

            return (
              <div
                key={idx}
                ref={(el) => {
                  bottleRefs.current[idx] = el;
                }}
                className="flex items-center justify-center"
              >
                <Bottle3D
                  bottleIndex={idx}
                  layers={layers}
                  capacity={BOTTLE_CAPACITY}
                  swatches={swatches}
                  skin={save.equippedSkin}
                  effect={save.equippedEffect}
                  isSelected={selectedIdx === idx}
                  isComplete={complete}
                  isHintSource={hintPair?.from === idx}
                  isHintTarget={hintPair?.to === idx}
                  isInvalidShake={invalidIdx === idx}
                  pourTilt={pourTilt}
                  colorblindSymbols={save.settings.colorblindSymbols}
                  highGraphics={save.settings.highGraphics}
                  compact={compactLayout}
                  onClick={() => handleBottleClick(idx)}
                />
              </div>
            );
          })}
        </div>

        {/* SVG Liquid Pour Stream Overlay */}
        {pouring && pouringSwatch && (
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none z-30 overflow-visible"
            aria-hidden="true"
          >
            <motion.path
              d={`M ${pouring.startX} ${pouring.startY} Q ${
                (pouring.startX + pouring.endX) / 2
              } ${Math.min(pouring.startY, pouring.endY) - 34} ${pouring.endX} ${
                pouring.endY
              }`}
              fill="none"
              stroke={pouringSwatch.top}
              strokeWidth="8"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0.95 }}
              animate={{ pathLength: 1, opacity: [0.95, 1, 0.25] }}
              transition={{ duration: 0.27, ease: 'easeOut' }}
              style={{
                filter: `drop-shadow(0 0 8px ${pouringSwatch.glow})`,
              }}
            />
            <motion.circle
              cx={pouring.endX}
              cy={pouring.endY}
              r="7"
              fill={pouringSwatch.top}
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: [0.5, 1.5, 0.2], opacity: [0, 0.9, 0] }}
              transition={{ duration: 0.28 }}
            />
          </svg>
        )}
      </main>

      {/* Bottom Ergonomic Thumb Controls */}
      <footer className="grid grid-cols-4 gap-2 sm:gap-3 pt-2">
        <button
          type="button"
          onClick={handleUndo}
          disabled={history.length === 0 || status !== 'playing'}
          className="min-h-[54px] px-2 py-2 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] disabled:opacity-40 border border-white/15 flex flex-col items-center justify-center gap-0.5 transition-colors active:scale-95"
        >
          <Undo2 size={19} className="text-violet-100" />
          <span className="text-[11px] font-semibold text-white">
            Undo {history.length > 0 ? `(${history.length})` : ''}
          </span>
        </button>

        <button
          type="button"
          onClick={handleHint}
          disabled={status !== 'playing'}
          className="min-h-[54px] px-2 py-2 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] disabled:opacity-40 border border-white/15 flex flex-col items-center justify-center gap-0.5 transition-colors active:scale-95"
        >
          <Lightbulb size={19} className="text-amber-300" />
          <span className="text-[11px] font-semibold text-white">
            {hintPair ? 'Pour Now' : `Hint · ${HINT_COST}`}
          </span>
        </button>

        <button
          type="button"
          onClick={handleExtraBottle}
          disabled={extraBottlesAdded >= 2 || status !== 'playing'}
          className="min-h-[54px] px-2 py-2 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] disabled:opacity-40 border border-white/15 flex flex-col items-center justify-center gap-0.5 transition-colors active:scale-95"
        >
          <Plus size={19} className="text-sky-300" />
          <span className="text-[11px] font-semibold text-white">
            {extraBottlesAdded >= 2 ? 'Max +2' : `+Bottle · ${EXTRA_BOTTLE_COST}`}
          </span>
        </button>

        <button
          type="button"
          onClick={handleRestart}
          className="min-h-[54px] px-2 py-2 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 flex flex-col items-center justify-center gap-0.5 transition-colors active:scale-95"
        >
          <RotateCcw size={19} className="text-violet-200" />
          <span className="text-[11px] font-semibold text-white">Restart</span>
        </button>
      </footer>

      {/* Rewarded Ad Free Hint */}
      <button
        type="button"
        onClick={handleRewardedHint}
        disabled={
          status !== 'playing' ||
          pouring !== null ||
          hintPair !== null ||
          rewardedHintLoading
        }
        className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-violet-600/25 hover:bg-violet-600/40 disabled:opacity-40 border border-violet-400/30 flex items-center justify-center gap-2 text-white text-xs font-semibold transition-colors"
      >
        <Lightbulb size={16} className="text-amber-300" />
        {rewardedHintLoading ? 'Loading Ad...' : 'Watch Ad · Free Hint'}
      </button>

      {/* Level Complete Celebration Modal */}
      {status === 'won' && winSummary && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Level Complete"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="w-full max-w-sm rounded-3xl bg-gradient-to-b from-[#231454] to-[#120C2E] border border-white/20 p-6 text-center shadow-2xl"
          >
            <div className="flex items-center justify-center gap-2 mb-3">
              {[1, 2, 3].map((s) => (
                <motion.div
                  key={s}
                  initial={{ scale: 0, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: s * 0.12, type: 'spring' }}
                >
                  <Star
                    size={s === 2 ? 40 : 32}
                    className={
                      s <= winSummary.stars
                        ? 'text-amber-300 fill-amber-300 drop-shadow-[0_0_10px_rgba(251,191,36,0.65)]'
                        : 'text-white/20'
                    }
                  />
                </motion.div>
              ))}
            </div>

            <h2 className="font-display text-3xl font-extrabold text-white">
              Crystal Clear!
            </h2>
            <p className="mt-1 text-sm text-violet-200/80">
              Level {levelNumber} solved in {movesCount} moves
            </p>

            <div className="mt-5 p-4 rounded-2xl bg-black/30 border border-white/10 flex items-center justify-center gap-3">
              <Coins size={22} className="text-amber-300" />
              <span className="font-mono-nums text-2xl font-bold text-white">
                +{winSummary.coinsEarned}
              </span>
              <span className="text-xs text-violet-200/75">coins earned</span>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => onNextLevel(Math.min(500, levelNumber + 1))}
                className="w-full min-h-[52px] rounded-2xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white font-display font-bold text-lg shadow-lg active:scale-[0.98] transition-transform"
              >
                {levelNumber < 500 ? `Next Level (${levelNumber + 1})` : 'Replay Level 500'}
              </button>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="min-h-[44px] rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/12 text-xs font-semibold text-white"
                >
                  Replay
                </button>
                <button
                  type="button"
                  onClick={onOpenMap}
                  className="min-h-[44px] rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/12 text-xs font-semibold text-white flex items-center justify-center gap-1.5"
                >
                  <Map size={14} />
                  <span>Level Map</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Challenge Failed Modal */}
      {status === 'failed' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Challenge Ended"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-sm rounded-3xl bg-[#1A103D] border border-rose-400/25 p-6 text-center shadow-2xl"
          >
            <h2 className="font-display text-2xl font-bold text-white">
              {failReason === 'time' ? "Time's Up!" : 'Out of Moves!'}
            </h2>
            <p className="mt-2 text-sm text-violet-200/80">
              {failReason === 'time'
                ? 'The crystal hourglass ran out before every bottle was sealed.'
                : `Level ${levelNumber} needed to be solved within ${levelConfig.moveLimit} moves.`}
            </p>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleRestart}
                className="w-full min-h-[50px] rounded-2xl bg-gradient-to-r from-violet-600 to-blue-600 text-white font-semibold shadow-lg active:scale-[0.98]"
              >
                Retry Challenge
              </button>
              <button
                type="button"
                onClick={() => onChangeMode('classic')}
                className="w-full min-h-[44px] rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/12 text-xs font-semibold text-violet-100"
              >
                Switch to Classic Mode
              </button>
              <button
                type="button"
                onClick={onExit}
                className="w-full min-h-[44px] rounded-xl text-xs font-medium text-violet-200/75 hover:text-white"
              >
                Back to Home
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
