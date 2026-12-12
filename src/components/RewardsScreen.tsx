import { useEffect, useState } from 'react';
import { ArrowLeft, Award, Check, Clock, Coins, Gift, History } from 'lucide-react';
import { ACHIEVEMENTS, DAILY_REWARD_SCHEDULE } from '../data/customization';
import type { AchievementDefinition, PlayerSaveData } from '../types/game';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

interface RewardsScreenProps {
  save: PlayerSaveData;
  onBack: () => void;
  onClaimDaily: () => void;
  onClaimAchievement: (achievement: AchievementDefinition) => void;
}

export function getAchievementMetricValue(
  save: PlayerSaveData,
  metric: AchievementDefinition['metric']
): number {
  switch (metric) {
    case 'levelsCompleted':
      return save.stats.levelsCompletedCount;
    case 'totalPours':
      return save.stats.totalPours;
    case 'timeModeWins':
      return save.stats.timeModeWins;
    case 'movesModeWins':
      return save.stats.movesModeWins;
    case 'dailyClaims':
      return save.dailyClaimsCount;
    case 'itemsUnlocked': {
      // Subtract 5 default starter items
      const totalUnlocked =
        save.unlockedSkins.length +
        save.unlockedPalettes.length +
        save.unlockedBackgrounds.length +
        save.unlockedEffects.length +
        save.unlockedAvatars.length;
      return Math.max(0, totalUnlocked - 5);
    }
    default:
      return 0;
  }
}

export function isDailyRewardAvailable(lastClaimAt: number | null, now = Date.now()): boolean {
  if (lastClaimAt === null) return true;
  return now - lastClaimAt >= ONE_DAY_MS;
}

function formatCountdown(msRemaining: number): string {
  const clamped = Math.max(0, Math.floor(msRemaining / 1000));
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(
    secs
  ).padStart(2, '0')}`;
}

export function RewardsScreen({
  save,
  onBack,
  onClaimDaily,
  onClaimAchievement,
}: RewardsScreenProps) {
  const [tab, setTab] = useState<'daily' | 'achievements' | 'history'>('daily');
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const dailyReady = isDailyRewardAvailable(save.dailyLastClaimAt, now);
  const msLeft =
    save.dailyLastClaimAt !== null
      ? Math.max(0, save.dailyLastClaimAt + ONE_DAY_MS - now)
      : 0;

  const currentReward = DAILY_REWARD_SCHEDULE[save.dailyStreakDay % 7];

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

        <h1 className="font-display text-xl font-bold text-white">Rewards</h1>

        <div className="flex items-center gap-1.5 min-h-[44px] px-3 rounded-2xl bg-white/[0.08] border border-white/15">
          <Coins size={16} className="text-amber-300" />
          <span className="font-mono-nums text-sm font-bold text-white">{save.coins}</span>
        </div>
      </header>

      {/* Segmented Tabs */}
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-black/30 border border-white/10">
        <button
          type="button"
          onClick={() => setTab('daily')}
          className={`min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all ${
            tab === 'daily'
              ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow'
              : 'text-violet-200/75 hover:text-white'
          }`}
        >
          <Gift size={15} />
          <span>Daily</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('achievements')}
          className={`min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all ${
            tab === 'achievements'
              ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow'
              : 'text-violet-200/75 hover:text-white'
          }`}
        >
          <Award size={15} />
          <span>Badges</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('history')}
          className={`min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all ${
            tab === 'history'
              ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow'
              : 'text-violet-200/75 hover:text-white'
          }`}
        >
          <History size={15} />
          <span>History</span>
        </button>
      </div>

      {/* Daily 24h Reward Cycle */}
      {tab === 'daily' && (
        <div className="flex flex-col gap-4">
          <div className="p-5 rounded-3xl bg-gradient-to-br from-violet-600/30 to-blue-600/20 border border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-amber-300">24-Hour Reward Cycle</p>
              <h2 className="font-display text-2xl font-bold text-white mt-0.5">
                {dailyReady
                  ? `${currentReward.label}: +${currentReward.coins} Coins`
                  : 'Next Daily Reward In'}
              </h2>
              <p className="text-xs sm:text-sm text-violet-100/80 mt-1">
                {dailyReady
                  ? 'Tap Claim to collect your crystal coin bonus.'
                  : `Come back in ${formatCountdown(msLeft)} to continue your 7-day streak.`}
              </p>
            </div>

            {dailyReady ? (
              <button
                type="button"
                onClick={onClaimDaily}
                className="shrink-0 min-h-[48px] px-6 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-bold text-sm shadow-lg active:scale-95 transition-transform"
              >
                Claim +{currentReward.coins}
              </button>
            ) : (
              <div className="shrink-0 min-h-[48px] px-5 rounded-2xl bg-black/35 border border-white/15 flex items-center justify-center gap-2 font-mono-nums text-sm font-bold text-violet-100">
                <Clock size={16} className="text-sky-300" />
                <span>{formatCountdown(msLeft)}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {DAILY_REWARD_SCHEDULE.map((item, idx) => {
              const claimed = idx < save.dailyStreakDay;
              const isToday = idx === save.dailyStreakDay;
              return (
                <div
                  key={item.day}
                  className={`p-4 rounded-2xl border flex flex-col items-center text-center gap-2 ${
                    isToday && dailyReady
                      ? 'bg-amber-400/15 border-amber-300/60 shadow-lg'
                      : claimed
                      ? 'bg-emerald-500/15 border-emerald-400/35'
                      : 'bg-white/[0.05] border-white/10'
                  } ${idx === 6 ? 'col-span-2 sm:col-span-2' : ''}`}
                >
                  <span className="text-xs font-medium text-violet-200/80">
                    {item.label}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Coins size={18} className="text-amber-300" />
                    <span className="font-mono-nums text-lg font-bold text-white">
                      {item.coins}
                    </span>
                  </div>
                  {claimed ? (
                    <span className="text-[11px] font-semibold text-emerald-300 flex items-center gap-1">
                      <Check size={12} /> Claimed
                    </span>
                  ) : isToday ? (
                    <span className="text-[11px] font-semibold text-amber-200">
                      {dailyReady ? 'Ready now' : 'Locked 24h'}
                    </span>
                  ) : (
                    <span className="text-[11px] text-violet-200/55">Upcoming</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Achievements Tab */}
      {tab === 'achievements' && (
        <div className="flex flex-col gap-3">
          {ACHIEVEMENTS.map((ach) => {
            const val = getAchievementMetricValue(save, ach.metric);
            const pct = Math.min(100, Math.round((val / ach.target) * 100));
            const claimed = save.claimedAchievements.includes(ach.id);
            const readyToClaim = !claimed && val >= ach.target;

            return (
              <div
                key={ach.id}
                className="p-4 rounded-2xl bg-white/[0.06] border border-white/12 flex items-center justify-between gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm sm:text-base font-semibold text-white truncate">
                      {ach.title}
                    </h3>
                    <span className="text-xs font-mono-nums text-amber-300 shrink-0">
                      +{ach.rewardCoins}
                    </span>
                  </div>
                  <p className="text-xs text-violet-200/75 mt-0.5">{ach.description}</p>
                  <div className="mt-2.5 flex items-center gap-2.5">
                    <div className="flex-1 h-2 rounded-full bg-black/35 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet-500 to-sky-400"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-mono-nums text-violet-200/80 shrink-0">
                      {Math.min(val, ach.target)}/{ach.target}
                    </span>
                  </div>
                </div>

                {claimed ? (
                  <div className="shrink-0 min-h-[44px] px-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center gap-1 text-xs font-semibold text-emerald-300">
                    <Check size={14} />
                    <span>Claimed</span>
                  </div>
                ) : readyToClaim ? (
                  <button
                    type="button"
                    onClick={() => onClaimAchievement(ach)}
                    className="shrink-0 min-h-[44px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow active:scale-95 transition-transform"
                  >
                    Claim
                  </button>
                ) : (
                  <div className="shrink-0 min-h-[44px] px-3 rounded-xl bg-white/[0.04] border border-white/10 flex items-center text-xs text-violet-200/60 font-mono-nums">
                    {pct}%
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Reward History Tab */}
      {tab === 'history' && (
        <div className="flex flex-col gap-2.5">
          {save.rewardHistory.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white/[0.05] border border-white/10 text-center text-sm text-violet-200/75">
              No reward transactions recorded yet.
            </div>
          ) : (
            save.rewardHistory.map((entry) => (
              <div
                key={entry.id}
                className="px-4 py-3.5 rounded-2xl bg-white/[0.06] border border-white/10 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate">{entry.title}</p>
                  <p className="text-xs text-violet-200/65">
                    {new Date(entry.timestamp).toLocaleDateString()} ·{' '}
                    {new Date(entry.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
                <span
                  className={`font-mono-nums text-sm font-bold shrink-0 ${
                    entry.amount >= 0 ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {entry.amount >= 0 ? `+${entry.amount}` : entry.amount}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
