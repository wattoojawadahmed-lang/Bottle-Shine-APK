
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CustomizeScreen } from './components/CustomizeScreen';
import { GameScreen } from './components/GameScreen';
import { HomeScreen } from './components/HomeScreen';
import { LevelMapScreen } from './components/LevelMapScreen';
import { LoadingScreen } from './components/LoadingScreen';
import { ProfileScreen } from './components/ProfileScreen';
import {
  getAchievementMetricValue,
  isDailyRewardAvailable,
  RewardsScreen,
} from './components/RewardsScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { TutorialModal } from './components/TutorialModal';
import {
  ACHIEVEMENTS,
  BACKGROUND_THEMES,
  DAILY_REWARD_SCHEDULE,
} from './data/customization';
import type {
  AchievementDefinition,
  AvatarId,
  BackgroundId,
  BottleSkinId,
  EffectId,
  GameMode,
  PaletteId,
  PlayerSaveData,
  ScreenId,
  SettingsState,
} from './types/game';
import { futureAdService } from './services/futureServices';
import { soundEngine } from './utils/audio';
import { clearSaveData, loadSaveData, persistSaveData } from './utils/storage';

export default function App() {
  const [save, setSave] = useState<PlayerSaveData>(() => loadSaveData());
  const [screen, setScreen] = useState<ScreenId>('home');
  const [activeLevel, setActiveLevel] = useState<number>(() => save.highestUnlockedLevel);
  const [selectedMode, setSelectedMode] = useState<GameMode>('classic');
  const [showLoading, setShowLoading] = useState<boolean>(() => save.settings.showTipsOnLaunch);
  const [showTutorial, setShowTutorial] = useState<boolean>(false);

  // Persist save data
  useEffect(() => {
    persistSaveData(save);
  }, [save]);

  // Sync ambient music setting
  useEffect(() => {
    soundEngine.syncMusic(save.settings.musicEnabled && !showLoading);

    const onVisibility = () => {
      if (document.hidden) {
        soundEngine.stopMusic();
      } else {
        soundEngine.syncMusic(save.settings.musicEnabled);
      }
    };

    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [save.settings.musicEnabled, showLoading]);

  // Show banner only during gameplay
  useEffect(() => {
    if (screen === 'game' && !showLoading) {
      void futureAdService.showBanner('bottom');
    } else {
      void futureAdService.hideBanner();
    }

    return () => {
      void futureAdService.hideBanner();
    };
  }, [screen, showLoading]);

  // Rewarded ad gives one free hint only after reward
  const handleWatchRewardedHint = useCallback(async (): Promise<boolean> => {
    const result = await futureAdService.showRewardedAd('free_hint');
    return result.rewarded;
  }, []);

  const activeTheme = useMemo(
    () =>
      BACKGROUND_THEMES.find((t) => t.id === save.equippedBackground) ||
      BACKGROUND_THEMES[0],
    [save.equippedBackground]
  );

  const hasClaimableRewards = useMemo(() => {
    if (isDailyRewardAvailable(save.dailyLastClaimAt)) return true;

    return ACHIEVEMENTS.some(
      (ach) =>
        !save.claimedAchievements.includes(ach.id) &&
        getAchievementMetricValue(save, ach.metric) >= ach.target
    );
  }, [save]);

  const launchLevel = useCallback(
    (levelNum: number) => {
      soundEngine.playTap(save.settings);
      setActiveLevel(levelNum);
      setScreen('game');

      if (!save.tutorialSeen) {
        setShowTutorial(true);
      }
    },
    [save.settings, save.tutorialSeen]
  );

  const handleCloseTutorial = () => {
    setShowTutorial(false);

    if (!save.tutorialSeen) {
      setSave((prev) => ({ ...prev, tutorialSeen: true }));
    }
  };

  const handleSpendCoins = useCallback(
    (amount: number, label: string): boolean => {
      if (save.coins < amount) return false;

      setSave((prev) => {
        if (prev.coins < amount) return prev;

        return {
          ...prev,
          coins: prev.coins - amount,
          rewardHistory: [
            {
              id: `spend_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              timestamp: Date.now(),
              title: label,
              amount: -amount,
              source: 'spend' as const,
            },
            ...prev.rewardHistory,
          ].slice(0, 50),
        };
      });

      return true;
    },
    [save.coins]
  );

  const handleRecordPour = useCallback(() => {
    setSave((prev) => ({
      ...prev,
      stats: {
        ...prev.stats,
        totalPours: prev.stats.totalPours + 1,
      },
    }));
  }, []);

  const handleRecordHint = useCallback(() => {
    setSave((prev) => ({
      ...prev,
      stats: {
        ...prev.stats,
        totalHintsUsed: prev.stats.totalHintsUsed + 1,
      },
    }));
  }, []);

  const handleRecordExtraBottle = useCallback(() => {
    setSave((prev) => ({
      ...prev,
      stats: {
        ...prev.stats,
        totalExtraBottlesUsed: prev.stats.totalExtraBottlesUsed + 1,
      },
    }));
  }, []);

  const handleLevelComplete = useCallback(
    (payload: {
      level: number;
      mode: GameMode;
      moves: number;
      elapsedSeconds: number;
      stars: number;
      coinsEarned: number;
    }) => {
      setSave((prev) => {
        const prevLevelEntry = prev.levelProgress[payload.level];
        const firstTimeClear = !prevLevelEntry?.completed;

        const nextUnlocked = Math.min(
          500,
          Math.max(prev.highestUnlockedLevel, payload.level + 1)
        );

        const nextStreak = prev.stats.currentWinStreak + 1;

        return {
          ...prev,
          coins: prev.coins + payload.coinsEarned,
          highestUnlockedLevel: nextUnlocked,
          levelProgress: {
            ...prev.levelProgress,
            [payload.level]: {
              completed: true,
              stars: Math.max(prevLevelEntry?.stars || 0, payload.stars),
              bestMoves:
                prevLevelEntry?.bestMoves != null
                  ? Math.min(prevLevelEntry.bestMoves, payload.moves)
                  : payload.moves,
              bestTimeSeconds:
                prevLevelEntry?.bestTimeSeconds != null
                  ? Math.min(prevLevelEntry.bestTimeSeconds, payload.elapsedSeconds)
                  : payload.elapsedSeconds,
            },
          },
          stats: {
            ...prev.stats,
            levelsCompletedCount: firstTimeClear
              ? prev.stats.levelsCompletedCount + 1
              : prev.stats.levelsCompletedCount,
            timeModeWins:
              payload.mode === 'time'
                ? prev.stats.timeModeWins + 1
                : prev.stats.timeModeWins,
            movesModeWins:
              payload.mode === 'moves'
                ? prev.stats.movesModeWins + 1
                : prev.stats.movesModeWins,
            currentWinStreak: nextStreak,
            bestWinStreak: Math.max(prev.stats.bestWinStreak, nextStreak),
          },
          rewardHistory: [
            {
              id: `lvl_${payload.level}_${Date.now()}`,
              timestamp: Date.now(),
              title: `Level ${payload.level} (${payload.mode})`,
              amount: payload.coinsEarned,
              source: 'level' as const,
            },
            ...prev.rewardHistory,
          ].slice(0, 50),
        };
      });
    },
    []
  );

  const handleClaimDaily = () => {
    if (!isDailyRewardAvailable(save.dailyLastClaimAt)) return;

    const reward = DAILY_REWARD_SCHEDULE[save.dailyStreakDay % 7];

    soundEngine.playWin(save.settings);

    setSave((prev) => ({
      ...prev,
      coins: prev.coins + reward.coins,
      dailyLastClaimAt: Date.now(),
      dailyStreakDay: (prev.dailyStreakDay + 1) % 7,
      dailyClaimsCount: prev.dailyClaimsCount + 1,
      rewardHistory: [
        {
          id: `daily_${Date.now()}`,
          timestamp: Date.now(),
          title: `Daily Reward · ${reward.label}`,
          amount: reward.coins,
          source: 'daily' as const,
        },
        ...prev.rewardHistory,
      ].slice(0, 50),
    }));
  };

  const handleClaimAchievement = (ach: AchievementDefinition) => {
    if (save.claimedAchievements.includes(ach.id)) return;

    soundEngine.playCoin(save.settings);

    setSave((prev) => ({
      ...prev,
      coins: prev.coins + ach.rewardCoins,
      claimedAchievements: [...prev.claimedAchievements, ach.id],
      rewardHistory: [
        {
          id: `ach_${ach.id}_${Date.now()}`,
          timestamp: Date.now(),
          title: `Achievement: ${ach.title}`,
          amount: ach.rewardCoins,
          source: 'achievement' as const,
        },
        ...prev.rewardHistory,
      ].slice(0, 50),
    }));
  };

  const handleUnlockAndEquip = ({
    category,
    id,
    cost,
    label,
  }: {
    category: 'skin' | 'palette' | 'background' | 'effect' | 'avatar';
    id: string;
    cost: number;
    label: string;
  }): { ok: boolean; reason?: string } => {
    const isUnlocked =
      (category === 'skin' && save.unlockedSkins.includes(id as BottleSkinId)) ||
      (category === 'palette' && save.unlockedPalettes.includes(id as PaletteId)) ||
      (category === 'background' && save.unlockedBackgrounds.includes(id as BackgroundId)) ||
      (category === 'effect' && save.unlockedEffects.includes(id as EffectId)) ||
      (category === 'avatar' && save.unlockedAvatars.includes(id as AvatarId));

    if (!isUnlocked && save.coins < cost) {
      soundEngine.playError(save.settings);
      return { ok: false, reason: `Need ${cost} coins to unlock ${label}` };
    }

    if (!isUnlocked) {
      soundEngine.playCoin(save.settings);
    } else {
      soundEngine.playSelect(save.settings);
    }

    setSave((prev) => {
      const next: PlayerSaveData = { ...prev };

      if (!isUnlocked) {
        next.coins = prev.coins - cost;
        next.rewardHistory = [
          {
            id: `unlock_${category}_${id}_${Date.now()}`,
            timestamp: Date.now(),
            title: `Unlocked ${label}`,
            amount: -cost,
            source: 'spend' as const,
          },
          ...prev.rewardHistory,
        ].slice(0, 50);
      }

      if (category === 'skin') {
        next.unlockedSkins = isUnlocked
          ? prev.unlockedSkins
          : [...prev.unlockedSkins, id as BottleSkinId];
        next.equippedSkin = id as BottleSkinId;
      } else if (category === 'palette') {
        next.unlockedPalettes = isUnlocked
          ? prev.unlockedPalettes
          : [...prev.unlockedPalettes, id as PaletteId];
        next.equippedPalette = id as PaletteId;
      } else if (category === 'background') {
        next.unlockedBackgrounds = isUnlocked
          ? prev.unlockedBackgrounds
          : [...prev.unlockedBackgrounds, id as BackgroundId];
        next.equippedBackground = id as BackgroundId;
      } else if (category === 'effect') {
        next.unlockedEffects = isUnlocked
          ? prev.unlockedEffects
          : [...prev.unlockedEffects, id as EffectId];
        next.equippedEffect = id as EffectId;
      } else if (category === 'avatar') {
        next.unlockedAvatars = isUnlocked
          ? prev.unlockedAvatars
          : [...prev.unlockedAvatars, id as AvatarId];
        next.avatarId = id as AvatarId;
      }

      return next;
    });

    return { ok: true };
  };

  const handleUpdateSettings = (patch: Partial<SettingsState>) => {
    setSave((prev) => {
      const updated = { ...prev.settings, ...patch };
      soundEngine.playTap(updated);
      return { ...prev, settings: updated };
    });
  };

  const handleResetProgress = () => {
    const fresh = clearSaveData();
    setSave(fresh);
    setActiveLevel(1);
    setScreen('home');
  };

  return (
    <div
      className={`relative min-h-[100dvh] w-full bg-gradient-to-b ${activeTheme.gradientClass} text-white overflow-x-hidden`}
    >
      {/* Subtle Ambient Atmospheric Glows */}
      <div
        className="fixed -top-24 -left-24 w-72 h-72 rounded-full bg-violet-600/20 pointer-events-none"
        style={{ filter: 'blur(72px)' }}
        aria-hidden="true"
      />

      <div
        className="fixed -bottom-24 -right-24 w-80 h-80 rounded-full bg-blue-600/20 pointer-events-none"
        style={{ filter: 'blur(80px)' }}
        aria-hidden="true"
      />

      <div className="relative z-10 min-h-[100dvh]">
        {screen === 'home' && (
          <HomeScreen
            save={save}
            selectedMode={selectedMode}
            hasClaimableRewards={hasClaimableRewards}
            onSelectMode={(m) => {
              soundEngine.playTap(save.settings);
              setSelectedMode(m);
            }}
            onPlayCurrent={() => launchLevel(save.highestUnlockedLevel)}
            onNavigate={(s) => {
              soundEngine.playTap(save.settings);
              setScreen(s);
            }}
          />
        )}

        {screen === 'game' && (
          <GameScreen
            levelNumber={activeLevel}
            mode={selectedMode}
            save={save}
            onExit={() => {
              soundEngine.playTap(save.settings);
              setScreen('home');
            }}
            onOpenMap={() => {
              soundEngine.playTap(save.settings);
              setScreen('map');
            }}
            onOpenTutorial={() => setShowTutorial(true)}
            onChangeMode={(m) => setSelectedMode(m)}
            onNextLevel={(nextLvl) => launchLevel(nextLvl)}
            onSpendCoins={handleSpendCoins}
            onRecordPour={handleRecordPour}
            onRecordHint={handleRecordHint}
            onRecordExtraBottle={handleRecordExtraBottle}
            onLevelComplete={handleLevelComplete}
            onWatchRewardedHint={handleWatchRewardedHint}
          />
        )}

        {screen === 'map' && (
          <LevelMapScreen
            save={save}
            selectedMode={selectedMode}
            onBack={() => {
              soundEngine.playTap(save.settings);
              setScreen('home');
            }}
            onPlayLevel={(lvl) => launchLevel(lvl)}
          />
        )}

        {screen === 'rewards' && (
          <RewardsScreen
            save={save}
            onBack={() => {
              soundEngine.playTap(save.settings);
              setScreen('home');
            }}
            onClaimDaily={handleClaimDaily}
            onClaimAchievement={handleClaimAchievement}
          />
        )}

        {screen === 'customize' && (
          <CustomizeScreen
            save={save}
            onBack={() => {
              soundEngine.playTap(save.settings);
              setScreen('home');
            }}
            onUnlockAndEquip={handleUnlockAndEquip}
          />
        )}

        {screen === 'profile' && (
          <ProfileScreen
            save={save}
            onBack={() => {
              soundEngine.playTap(save.settings);
              setScreen('home');
            }}
            onNavigate={(s) => {
              soundEngine.playTap(save.settings);
              setScreen(s);
            }}
            onUpdateName={(name) =>
              setSave((prev) => ({ ...prev, playerName: name }))
            }
          />
        )}

        {screen === 'settings' && (
          <SettingsScreen
            settings={save.settings}
            onBack={() => {
              soundEngine.playTap(save.settings);
              setScreen('home');
            }}
            onUpdateSettings={handleUpdateSettings}
            onOpenTutorial={() => setShowTutorial(true)}
            onResetProgress={handleResetProgress}
          />
        )}
      </div>

      {showLoading && (
        <LoadingScreen
          paletteId={save.equippedPalette}
          onFinish={() => setShowLoading(false)}
        />
      )}

      {showTutorial && (
        <TutorialModal
          paletteId={save.equippedPalette}
          onClose={handleCloseTutorial}
        />
      )}
    </div>
  );
}
