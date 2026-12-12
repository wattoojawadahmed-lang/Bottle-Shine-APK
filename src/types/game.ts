export type ScreenId =
  | 'home'
  | 'game'
  | 'map'
  | 'rewards'
  | 'customize'
  | 'profile'
  | 'settings';

export type GameMode = 'classic' | 'time' | 'moves';

export type BottleSkinId =
  | 'crystal'
  | 'fluted'
  | 'hex'
  | 'amphora'
  | 'diamond';

export type PaletteId =
  | 'prism'
  | 'gemstone'
  | 'pastel'
  | 'oceanic'
  | 'berry';

export type BackgroundId =
  | 'twilight_violet'
  | 'midnight_sapphire'
  | 'nebula_indigo'
  | 'deep_aurora'
  | 'velvet_dusk';

export type EffectId =
  | 'bubbles'
  | 'starlight'
  | 'frost'
  | 'gold_spark';

export type AvatarId =
  | 'drop'
  | 'crescent'
  | 'prism'
  | 'crown'
  | 'wave'
  | 'flask';

export interface LiquidSwatch {
  id: number;
  name: string;
  base: string;
  top: string;
  glow: string;
  symbol: string;
}

export interface WorldDefinition {
  id: number;
  name: string;
  subtitle: string;
  startLevel: number;
  endLevel: number;
  accentFrom: string;
  accentTo: string;
  unlockRequirementLevel: number;
}

export interface LevelConfig {
  level: number;
  worldId: number;
  title: string;
  colorCount: number;
  emptyCount: number;
  capacity: number;
  initialBottles: number[][];
  optimalMoves: number;
  moveLimit: number;
  timeLimitSeconds: number;
  baseCoins: number;
}

export interface LevelProgress {
  completed: boolean;
  stars: number; // 0..3
  bestMoves: number | null;
  bestTimeSeconds: number | null;
}

export interface RewardHistoryEntry {
  id: string;
  timestamp: number;
  title: string;
  amount: number;
  source: 'level' | 'daily' | 'achievement' | 'spend';
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  rewardCoins: number;
  target: number;
  metric:
    | 'levelsCompleted'
    | 'totalPours'
    | 'timeModeWins'
    | 'movesModeWins'
    | 'itemsUnlocked'
    | 'dailyClaims';
}

export interface SettingsState {
  soundEnabled: boolean;
  musicEnabled: boolean;
  vibrationEnabled: boolean;
  highGraphics: boolean;
  colorblindSymbols: boolean;
  showTipsOnLaunch: boolean;
}

export interface PlayerStats {
  levelsCompletedCount: number;
  totalPours: number;
  totalHintsUsed: number;
  totalExtraBottlesUsed: number;
  timeModeWins: number;
  movesModeWins: number;
  currentWinStreak: number;
  bestWinStreak: number;
}

export interface PlayerSaveData {
  version: number;
  playerName: string;
  avatarId: AvatarId;
  coins: number;
  highestUnlockedLevel: number;
  levelProgress: Record<number, LevelProgress>;
  unlockedSkins: BottleSkinId[];
  equippedSkin: BottleSkinId;
  unlockedPalettes: PaletteId[];
  equippedPalette: PaletteId;
  unlockedBackgrounds: BackgroundId[];
  equippedBackground: BackgroundId;
  unlockedEffects: EffectId[];
  equippedEffect: EffectId;
  unlockedAvatars: AvatarId[];
  dailyLastClaimAt: number | null;
  dailyStreakDay: number; // 0..6
  dailyClaimsCount: number;
  claimedAchievements: string[];
  rewardHistory: RewardHistoryEntry[];
  tutorialSeen: boolean;
  stats: PlayerStats;
  settings: SettingsState;
}
