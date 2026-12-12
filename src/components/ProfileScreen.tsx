import { useState } from 'react';
import { ArrowLeft, Award, Check, Coins, Edit3, Flame, Star, Trophy } from 'lucide-react';
import { ACHIEVEMENTS } from '../data/customization';
import type { PlayerSaveData, ScreenId } from '../types/game';
import { PlayerAvatar } from './PlayerAvatar';
import { getAchievementMetricValue } from './RewardsScreen';

interface ProfileScreenProps {
  save: PlayerSaveData;
  onBack: () => void;
  onNavigate: (screen: ScreenId) => void;
  onUpdateName: (name: string) => void;
}

export function ProfileScreen({
  save,
  onBack,
  onNavigate,
  onUpdateName,
}: ProfileScreenProps) {
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(save.playerName);

  const totalStars = Object.values(save.levelProgress).reduce(
    (sum, p) => sum + (p.stars || 0),
    0
  );

  const unlockedAchievements = ACHIEVEMENTS.filter(
    (a) => getAchievementMetricValue(save, a.metric) >= a.target
  ).length;

  const commitName = () => {
    const trimmed = draftName.trim();
    if (trimmed.length > 0) {
      onUpdateName(trimmed.slice(0, 20));
    } else {
      setDraftName(save.playerName);
    }
    setEditing(false);
  };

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
        <h1 className="font-display text-xl font-bold text-white">Player Profile</h1>
        <div className="min-w-[44px]" />
      </header>

      {/* Player Identity Card */}
      <section className="p-5 rounded-3xl bg-white/[0.07] border border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate('customize')}
            className="relative group"
            aria-label="Change Avatar"
          >
            <PlayerAvatar avatarId={save.avatarId} size="xl" />
          </button>

          <div>
            {editing ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={draftName}
                  maxLength={20}
                  onChange={(e) => setDraftName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && commitName()}
                  className="px-3 py-1.5 rounded-xl bg-black/40 border border-violet-300/45 text-white text-base font-semibold focus:outline-none w-40"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={commitName}
                  aria-label="Save name"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-emerald-500 text-slate-950"
                >
                  <Check size={16} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <h2 className="font-display text-2xl font-bold text-white">
                  {save.playerName}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setDraftName(save.playerName);
                    setEditing(true);
                  }}
                  aria-label="Edit player name"
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl text-violet-200/80 hover:text-white hover:bg-white/10"
                >
                  <Edit3 size={15} />
                </button>
              </div>
            )}

            <p className="text-xs sm:text-sm text-violet-200/80 mt-0.5 font-mono-nums">
              Unlocked Level {save.highestUnlockedLevel} · {totalStars} ★ earned
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2.5 rounded-2xl bg-black/30 border border-white/10 flex items-center gap-2">
            <Coins size={18} className="text-amber-300" />
            <span className="font-mono-nums text-lg font-bold text-white">{save.coins}</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('customize')}
            className="min-h-[44px] px-4 rounded-2xl bg-white/12 hover:bg-white/20 text-xs font-semibold text-white"
          >
            Edit Avatar
          </button>
        </div>
      </section>

      {/* Statistics Grid */}
      <section className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <StatTile
          icon={<Trophy size={18} className="text-amber-300" />}
          label="Levels Cleared"
          value={String(save.stats.levelsCompletedCount)}
        />
        <StatTile
          icon={<Star size={18} className="text-sky-300" />}
          label="Total Stars"
          value={String(totalStars)}
        />
        <StatTile
          icon={<Flame size={18} className="text-rose-300" />}
          label="Best Streak"
          value={String(save.stats.bestWinStreak)}
        />
        <StatTile label="Total Valid Pours" value={String(save.stats.totalPours)} />
        <StatTile label="Timed Mode Wins" value={String(save.stats.timeModeWins)} />
        <StatTile label="Move Mode Wins" value={String(save.stats.movesModeWins)} />
      </section>

      {/* Achievements Summary */}
      <section className="p-5 rounded-3xl bg-white/[0.06] border border-white/12 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-violet-500/25 border border-violet-400/30 flex items-center justify-center text-violet-200">
            <Award size={22} />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Achievements</h3>
            <p className="text-xs text-violet-200/75 font-mono-nums">
              {unlockedAchievements} of {ACHIEVEMENTS.length} milestones completed
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('rewards')}
          className="min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-xs font-semibold text-white"
        >
          View Rewards
        </button>
      </section>

      <div className="p-4 rounded-2xl bg-black/25 border border-white/10 text-xs text-violet-200/70 leading-relaxed">
        All progress, coins, stars, and unlocked items are saved directly on this device for instant offline play. Cloud sync and global leaderboards are not active in this offline version.
      </div>
    </div>
  );
}

function StatTile({
  icon,
  label,
  value,
}: {
  icon?: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="p-4 rounded-2xl bg-white/[0.06] border border-white/12 flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <span className="text-xs text-violet-200/75">{label}</span>
        {icon}
      </div>
      <span className="font-mono-nums text-2xl font-bold text-white">{value}</span>
    </div>
  );
}
