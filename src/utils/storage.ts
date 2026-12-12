import type {
  AvatarId,
  BackgroundId,
  BottleSkinId,
  EffectId,
  PaletteId,
  PlayerSaveData,
} from '../types/game';

const STORAGE_KEY = 'bottle_shine_save_v1';
const SAVE_VERSION = 1;

export function createDefaultSaveData(): PlayerSaveData {
  return {
    version: SAVE_VERSION,
    playerName: 'Alchemist',
    avatarId: 'drop',
    coins: 120,
    highestUnlockedLevel: 1,
    levelProgress: {},
    unlockedSkins: ['crystal'],
    equippedSkin: 'crystal',
    unlockedPalettes: ['prism'],
    equippedPalette: 'prism',
    unlockedBackgrounds: ['twilight_violet'],
    equippedBackground: 'twilight_violet',
    unlockedEffects: ['bubbles'],
    equippedEffect: 'bubbles',
    unlockedAvatars: ['drop'],
    dailyLastClaimAt: null,
    dailyStreakDay: 0,
    dailyClaimsCount: 0,
    claimedAchievements: [],
    rewardHistory: [
      {
        id: 'welcome_bonus',
        timestamp: Date.now(),
        title: 'Welcome Crystal Bonus',
        amount: 120,
        source: 'daily',
      },
    ],
    tutorialSeen: false,
    stats: {
      levelsCompletedCount: 0,
      totalPours: 0,
      totalHintsUsed: 0,
      totalExtraBottlesUsed: 0,
      timeModeWins: 0,
      movesModeWins: 0,
      currentWinStreak: 0,
      bestWinStreak: 0,
    },
    settings: {
      soundEnabled: true,
      musicEnabled: false,
      vibrationEnabled: true,
      highGraphics: true,
      colorblindSymbols: false,
      showTipsOnLaunch: true,
    },
  };
}

function asStringArray<T extends string>(val: unknown, fallback: T[]): T[] {
  if (!Array.isArray(val)) return fallback;
  const filtered = val.filter((x): x is T => typeof x === 'string');
  return filtered.length > 0 ? filtered : fallback;
}

export function loadSaveData(): PlayerSaveData {
  const defaults = createDefaultSaveData();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PlayerSaveData>;
    if (!parsed || typeof parsed !== 'object') return defaults;

    return {
      version: SAVE_VERSION,
      playerName:
        typeof parsed.playerName === 'string' && parsed.playerName.trim().length > 0
          ? parsed.playerName.slice(0, 20)
          : defaults.playerName,
      avatarId: (typeof parsed.avatarId === 'string' ? parsed.avatarId : defaults.avatarId) as AvatarId,
      coins: typeof parsed.coins === 'number' && Number.isFinite(parsed.coins) && parsed.coins >= 0
        ? Math.floor(parsed.coins)
        : defaults.coins,
      highestUnlockedLevel:
        typeof parsed.highestUnlockedLevel === 'number' && parsed.highestUnlockedLevel >= 1
          ? Math.min(500, Math.floor(parsed.highestUnlockedLevel))
          : defaults.highestUnlockedLevel,
      levelProgress:
        parsed.levelProgress && typeof parsed.levelProgress === 'object'
          ? parsed.levelProgress
          : {},
      unlockedSkins: asStringArray<BottleSkinId>(parsed.unlockedSkins, defaults.unlockedSkins),
      equippedSkin: (parsed.equippedSkin || defaults.equippedSkin) as BottleSkinId,
      unlockedPalettes: asStringArray<PaletteId>(parsed.unlockedPalettes, defaults.unlockedPalettes),
      equippedPalette: (parsed.equippedPalette || defaults.equippedPalette) as PaletteId,
      unlockedBackgrounds: asStringArray<BackgroundId>(
        parsed.unlockedBackgrounds,
        defaults.unlockedBackgrounds
      ),
      equippedBackground: (parsed.equippedBackground || defaults.equippedBackground) as BackgroundId,
      unlockedEffects: asStringArray<EffectId>(parsed.unlockedEffects, defaults.unlockedEffects),
      equippedEffect: (parsed.equippedEffect || defaults.equippedEffect) as EffectId,
      unlockedAvatars: asStringArray<AvatarId>(parsed.unlockedAvatars, defaults.unlockedAvatars),
      dailyLastClaimAt:
        typeof parsed.dailyLastClaimAt === 'number' ? parsed.dailyLastClaimAt : null,
      dailyStreakDay:
        typeof parsed.dailyStreakDay === 'number'
          ? Math.max(0, Math.min(6, Math.floor(parsed.dailyStreakDay)))
          : 0,
      dailyClaimsCount:
        typeof parsed.dailyClaimsCount === 'number' ? Math.max(0, parsed.dailyClaimsCount) : 0,
      claimedAchievements: asStringArray<string>(parsed.claimedAchievements, []),
      rewardHistory: Array.isArray(parsed.rewardHistory)
        ? parsed.rewardHistory.slice(0, 50)
        : defaults.rewardHistory,
      tutorialSeen: Boolean(parsed.tutorialSeen),
      stats: {
        ...defaults.stats,
        ...(parsed.stats && typeof parsed.stats === 'object' ? parsed.stats : {}),
      },
      settings: {
        ...defaults.settings,
        ...(parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {}),
      },
    };
  } catch {
    return defaults;
  }
}

export function persistSaveData(data: PlayerSaveData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Gracefully ignore storage quota or private-mode exceptions
  }
}

export function clearSaveData(): PlayerSaveData {
  const fresh = createDefaultSaveData();
  persistSaveData(fresh);
  return fresh;
}
