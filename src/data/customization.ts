import type {
  AchievementDefinition,
  AvatarId,
  BackgroundId,
  BottleSkinId,
  EffectId,
  LiquidSwatch,
  PaletteId,
  WorldDefinition,
} from '../types/game';

export const WORLDS: WorldDefinition[] = [
  {
    id: 1,
    name: 'Amethyst Springs',
    subtitle: 'Crystal foundations & gentle pours',
    startLevel: 1,
    endLevel: 50,
    accentFrom: '#7C3AED',
    accentTo: '#3B82F6',
    unlockRequirementLevel: 1,
  },
  {
    id: 2,
    name: 'Sapphire Mist',
    subtitle: 'Deep blue harmonics',
    startLevel: 51,
    endLevel: 100,
    accentFrom: '#2563EB',
    accentTo: '#06B6D4',
    unlockRequirementLevel: 51,
  },
  {
    id: 3,
    name: 'Violet Aurora',
    subtitle: 'Shimmering polar gradients',
    startLevel: 101,
    endLevel: 150,
    accentFrom: '#8B5CF6',
    accentTo: '#EC4899',
    unlockRequirementLevel: 101,
  },
  {
    id: 4,
    name: 'Cobalt Cavern',
    subtitle: 'Subterranean mineral prisms',
    startLevel: 151,
    endLevel: 200,
    accentFrom: '#1D4ED8',
    accentTo: '#6366F1',
    unlockRequirementLevel: 151,
  },
  {
    id: 5,
    name: 'Celestial Prism',
    subtitle: 'Refracted starlight vessels',
    startLevel: 201,
    endLevel: 250,
    accentFrom: '#6D28D9',
    accentTo: '#0EA5E9',
    unlockRequirementLevel: 201,
  },
  {
    id: 6,
    name: 'Indigo Tides',
    subtitle: 'Layered abyssal currents',
    startLevel: 251,
    endLevel: 300,
    accentFrom: '#4338CA',
    accentTo: '#14B8A6',
    unlockRequirementLevel: 251,
  },
  {
    id: 7,
    name: 'Orchid Spire',
    subtitle: 'Precision alchemical symmetry',
    startLevel: 301,
    endLevel: 350,
    accentFrom: '#9333EA',
    accentTo: '#F43F5E',
    unlockRequirementLevel: 301,
  },
  {
    id: 8,
    name: 'Glacier Vault',
    subtitle: 'Frosted quartz clarity',
    startLevel: 351,
    endLevel: 400,
    accentFrom: '#0284C7',
    accentTo: '#818CF8',
    unlockRequirementLevel: 351,
  },
  {
    id: 9,
    name: 'Astral Conservatory',
    subtitle: 'Master-grade vessel puzzles',
    startLevel: 401,
    endLevel: 450,
    accentFrom: '#5B21B6',
    accentTo: '#38BDF8',
    unlockRequirementLevel: 401,
  },
  {
    id: 10,
    name: 'Crown of Shine',
    subtitle: 'Grandmaster crystalline finale',
    startLevel: 451,
    endLevel: 500,
    accentFrom: '#A855F7',
    accentTo: '#F59E0B',
    unlockRequirementLevel: 451,
  },
];

export const WATER_PALETTES: Record<
  PaletteId,
  {
    id: PaletteId;
    name: string;
    description: string;
    cost: number;
    swatches: LiquidSwatch[];
  }
> = {
  prism: {
    id: 'prism',
    name: 'Vibrant Prism',
    description: 'Signature radiant jewel liquids',
    cost: 0,
    swatches: [
      { id: 0, name: 'Electric Violet', base: '#7C3AED', top: '#A78BFA', glow: 'rgba(139,92,246,0.55)', symbol: '◆' },
      { id: 1, name: 'Azure Sky', base: '#2563EB', top: '#60A5FA', glow: 'rgba(59,130,246,0.55)', symbol: '●' },
      { id: 2, name: 'Coral Rose', base: '#E11D48', top: '#FB7185', glow: 'rgba(244,63,94,0.55)', symbol: '▲' },
      { id: 3, name: 'Emerald Mint', base: '#059669', top: '#34D399', glow: 'rgba(16,185,129,0.55)', symbol: '■' },
      { id: 4, name: 'Solar Amber', base: '#D97706', top: '#FBBF24', glow: 'rgba(245,158,11,0.55)', symbol: '★' },
      { id: 5, name: 'Cyan Wave', base: '#0891B2', top: '#22D3EE', glow: 'rgba(6,182,212,0.55)', symbol: '✦' },
      { id: 6, name: 'Magenta Bloom', base: '#C026D3', top: '#E879F9', glow: 'rgba(217,70,239,0.55)', symbol: '✚' },
      { id: 7, name: 'Lime Citrine', base: '#65A30D', top: '#A3E635', glow: 'rgba(132,204,22,0.55)', symbol: '⬢' },
      { id: 8, name: 'Tangerine Glow', base: '#EA580C', top: '#FB923C', glow: 'rgba(249,115,22,0.55)', symbol: '◈' },
      { id: 9, name: 'Pearl Indigo', base: '#4338CA', top: '#818CF8', glow: 'rgba(99,102,241,0.55)', symbol: '◉' },
    ],
  },
  gemstone: {
    id: 'gemstone',
    name: 'Royal Gemstones',
    description: 'Deep saturated mineral tones',
    cost: 120,
    swatches: [
      { id: 0, name: 'Amethyst', base: '#6D28D9', top: '#C4B5FD', glow: 'rgba(109,40,217,0.5)', symbol: '◆' },
      { id: 1, name: 'Sapphire', base: '#1D4ED8', top: '#93C5FD', glow: 'rgba(29,78,216,0.5)', symbol: '●' },
      { id: 2, name: 'Ruby', base: '#BE123C', top: '#FDA4AF', glow: 'rgba(190,18,60,0.5)', symbol: '▲' },
      { id: 3, name: 'Jade', base: '#047857', top: '#6EE7B7', glow: 'rgba(4,120,87,0.5)', symbol: '■' },
      { id: 4, name: 'Topaz', base: '#B45309', top: '#FCD34D', glow: 'rgba(180,83,9,0.5)', symbol: '★' },
      { id: 5, name: 'Aquamarine', base: '#0E7490', top: '#67E8F9', glow: 'rgba(14,116,144,0.5)', symbol: '✦' },
      { id: 6, name: 'Garnet', base: '#9D174D', top: '#F472B6', glow: 'rgba(157,23,77,0.5)', symbol: '✚' },
      { id: 7, name: 'Peridot', base: '#4D7C0F', top: '#BEF264', glow: 'rgba(77,124,15,0.5)', symbol: '⬢' },
      { id: 8, name: 'Ambergris', base: '#C2410C', top: '#FDBA74', glow: 'rgba(194,65,12,0.5)', symbol: '◈' },
      { id: 9, name: 'Tanzanite', base: '#3730A3', top: '#A5B4FC', glow: 'rgba(55,48,163,0.5)', symbol: '◉' },
    ],
  },
  pastel: {
    id: 'pastel',
    name: 'Silk Pastels',
    description: 'Soft dreamy translucent tints',
    cost: 150,
    swatches: [
      { id: 0, name: 'Lavender Mist', base: '#8B5CF6', top: '#DDD6FE', glow: 'rgba(167,139,250,0.45)', symbol: '◆' },
      { id: 1, name: 'Powder Blue', base: '#3B82F6', top: '#BFDBFE', glow: 'rgba(96,165,250,0.45)', symbol: '●' },
      { id: 2, name: 'Blush Peach', base: '#F43F5E', top: '#FECDD3', glow: 'rgba(251,113,133,0.45)', symbol: '▲' },
      { id: 3, name: 'Seafoam', base: '#10B981', top: '#A7F3D0', glow: 'rgba(52,211,153,0.45)', symbol: '■' },
      { id: 4, name: 'Buttercream', base: '#F59E0B', top: '#FDE68A', glow: 'rgba(251,191,36,0.45)', symbol: '★' },
      { id: 5, name: 'Glacier Ice', base: '#06B6D4', top: '#A5F3FC', glow: 'rgba(34,211,238,0.45)', symbol: '✦' },
      { id: 6, name: 'Lilac Rose', base: '#D946EF', top: '#F5D0FE', glow: 'rgba(232,121,249,0.45)', symbol: '✚' },
      { id: 7, name: 'Matcha', base: '#84CC16', top: '#D9F99D', glow: 'rgba(163,230,53,0.45)', symbol: '⬢' },
      { id: 8, name: 'Apricot', base: '#F97316', top: '#FED7AA', glow: 'rgba(251,146,60,0.45)', symbol: '◈' },
      { id: 9, name: 'Periwinkle', base: '#6366F1', top: '#C7D2FE', glow: 'rgba(129,140,248,0.45)', symbol: '◉' },
    ],
  },
  oceanic: {
    id: 'oceanic',
    name: 'Bioluminescent Sea',
    description: 'Deep reef & lagoon spectrum',
    cost: 180,
    swatches: [
      { id: 0, name: 'Abyss Violet', base: '#5B21B6', top: '#A78BFA', glow: 'rgba(91,33,182,0.55)', symbol: '◆' },
      { id: 1, name: 'Mariana Blue', base: '#1E40AF', top: '#60A5FA', glow: 'rgba(30,64,175,0.55)', symbol: '●' },
      { id: 2, name: 'Coral Reef', base: '#F43F5E', top: '#FDA4AF', glow: 'rgba(244,63,94,0.55)', symbol: '▲' },
      { id: 3, name: 'Kelp Emerald', base: '#0D9488', top: '#5EEAD4', glow: 'rgba(13,148,136,0.55)', symbol: '■' },
      { id: 4, name: 'Sunbeam Gold', base: '#EAB308', top: '#FEF08A', glow: 'rgba(234,179,8,0.55)', symbol: '★' },
      { id: 5, name: 'Electric Lagoon', base: '#0284C7', top: '#38BDF8', glow: 'rgba(2,132,199,0.55)', symbol: '✦' },
      { id: 6, name: 'Anemone Pink', base: '#DB2777', top: '#F9A8D4', glow: 'rgba(219,39,119,0.55)', symbol: '✚' },
      { id: 7, name: 'Sea Glass', base: '#16A34A', top: '#86EFAC', glow: 'rgba(22,163,74,0.55)', symbol: '⬢' },
      { id: 8, name: 'Clownfish', base: '#EA580C', top: '#FDBA74', glow: 'rgba(234,88,12,0.55)', symbol: '◈' },
      { id: 9, name: 'Midnight Tide', base: '#312E81', top: '#818CF8', glow: 'rgba(49,46,129,0.55)', symbol: '◉' },
    ],
  },
  berry: {
    id: 'berry',
    name: 'Twilight Berry',
    description: 'Rich dusk & nectar hues',
    cost: 220,
    swatches: [
      { id: 0, name: 'Blackberry', base: '#7E22CE', top: '#D8B4FE', glow: 'rgba(126,34,206,0.55)', symbol: '◆' },
      { id: 1, name: 'Blueberry', base: '#2563EB', top: '#93C5FD', glow: 'rgba(37,99,235,0.55)', symbol: '●' },
      { id: 2, name: 'Cranberry', base: '#DC2626', top: '#FCA5A5', glow: 'rgba(220,38,38,0.55)', symbol: '▲' },
      { id: 3, name: 'Mint Leaf', base: '#10B981', top: '#6EE7B7', glow: 'rgba(16,185,129,0.55)', symbol: '■' },
      { id: 4, name: 'Honey Nectar', base: '#F59E0B', top: '#FDE68A', glow: 'rgba(245,158,11,0.55)', symbol: '★' },
      { id: 5, name: 'Sky Fizz', base: '#0EA5E9', top: '#7DD3FC', glow: 'rgba(14,165,233,0.55)', symbol: '✦' },
      { id: 6, name: 'Raspberry', base: '#BE185D', top: '#F472B6', glow: 'rgba(190,24,93,0.55)', symbol: '✚' },
      { id: 7, name: 'Kiwi', base: '#65A30D', top: '#BEF264', glow: 'rgba(101,163,13,0.55)', symbol: '⬢' },
      { id: 8, name: 'Blood Orange', base: '#C2410C', top: '#FB923C', glow: 'rgba(194,65,12,0.55)', symbol: '◈' },
      { id: 9, name: 'Plum Wine', base: '#4F46E5', top: '#A5B4FC', glow: 'rgba(79,70,229,0.55)', symbol: '◉' },
    ],
  },
};

export const BOTTLE_SKINS: {
  id: BottleSkinId;
  name: string;
  description: string;
  cost: number;
}[] = [
  { id: 'crystal', name: 'Classic Crystal', description: 'Sleek cylindrical laboratory glass', cost: 0 },
  { id: 'fluted', name: 'Royal Fluted', description: 'Refined vertical light-catching ribs', cost: 100 },
  { id: 'hex', name: 'Hexagonal Prism', description: 'Faceted geometric apothecary silhouette', cost: 160 },
  { id: 'amphora', name: 'Amphora Curve', description: 'Graceful tapered neck & rounded belly', cost: 220 },
  { id: 'diamond', name: 'Diamond Cut', description: 'Tapered luxury crystal decanter', cost: 300 },
];

export const BACKGROUND_THEMES: {
  id: BackgroundId;
  name: string;
  description: string;
  cost: number;
  gradientClass: string;
  previewColors: [string, string, string];
}[] = [
  {
    id: 'twilight_violet',
    name: 'Twilight Violet',
    description: 'Signature purple, violet & sapphire depth',
    cost: 0,
    gradientClass: 'from-[#100826] via-[#1D1147] to-[#0B173B]',
    previewColors: ['#100826', '#1D1147', '#0B173B'],
  },
  {
    id: 'midnight_sapphire',
    name: 'Midnight Sapphire',
    description: 'Deep ocean blue & cobalt velvet',
    cost: 120,
    gradientClass: 'from-[#060E28] via-[#0F2357] to-[#1A1346]',
    previewColors: ['#060E28', '#0F2357', '#1A1346'],
  },
  {
    id: 'nebula_indigo',
    name: 'Nebula Indigo',
    description: 'Rich cosmic indigo & magenta glow',
    cost: 160,
    gradientClass: 'from-[#16072B] via-[#2B1055] to-[#111942]',
    previewColors: ['#16072B', '#2B1055', '#111942'],
  },
  {
    id: 'deep_aurora',
    name: 'Deep Aurora',
    description: 'Polar violet blended with teal mist',
    cost: 200,
    gradientClass: 'from-[#09152B] via-[#1B1852] to-[#092B3A]',
    previewColors: ['#09152B', '#1B1852', '#092B3A'],
  },
  {
    id: 'velvet_dusk',
    name: 'Velvet Dusk',
    description: 'Plum-violet obsidian contrast',
    cost: 240,
    gradientClass: 'from-[#14071F] via-[#240F42] to-[#10102D]',
    previewColors: ['#14071F', '#240F42', '#10102D'],
  },
];

export const VISUAL_EFFECTS: {
  id: EffectId;
  name: string;
  description: string;
  cost: number;
}[] = [
  { id: 'bubbles', name: 'Rising Bubbles', description: 'Effervescent micro-bubbles inside bottles', cost: 0 },
  { id: 'starlight', name: 'Starlight Shimmer', description: 'Twinkling glass rim highlights & sparks', cost: 110 },
  { id: 'frost', name: 'Frost Aura', description: 'Crystalline cold halo on completed bottles', cost: 150 },
  { id: 'gold_spark', name: 'Golden Seal', description: 'Radiant golden glow when a bottle completes', cost: 200 },
];

export const PLAYER_AVATARS: {
  id: AvatarId;
  name: string;
  cost: number;
  bgFrom: string;
  bgTo: string;
}[] = [
  { id: 'drop', name: 'Crystal Drop', cost: 0, bgFrom: '#7C3AED', bgTo: '#2563EB' },
  { id: 'crescent', name: 'Violet Moon', cost: 60, bgFrom: '#6D28D9', bgTo: '#EC4899' },
  { id: 'prism', name: 'Prism Star', cost: 90, bgFrom: '#2563EB', bgTo: '#06B6D4' },
  { id: 'crown', name: 'Alchemist Crown', cost: 140, bgFrom: '#9333EA', bgTo: '#F59E0B' },
  { id: 'wave', name: 'Sapphire Wave', cost: 120, bgFrom: '#1D4ED8', bgTo: '#14B8A6' },
  { id: 'flask', name: 'Master Flask', cost: 180, bgFrom: '#4338CA', bgTo: '#A855F7' },
];

export const DAILY_REWARD_SCHEDULE = [
  { day: 1, coins: 40, label: 'Day 1' },
  { day: 2, coins: 60, label: 'Day 2' },
  { day: 3, coins: 85, label: 'Day 3' },
  { day: 4, coins: 110, label: 'Day 4' },
  { day: 5, coins: 140, label: 'Day 5' },
  { day: 6, coins: 180, label: 'Day 6' },
  { day: 7, coins: 300, label: 'Day 7 Jackpot' },
];

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first_pour',
    title: 'First Crystal',
    description: 'Complete your very first level',
    rewardCoins: 40,
    target: 1,
    metric: 'levelsCompleted',
  },
  {
    id: 'crystal_five',
    title: 'Steady Hand',
    description: 'Complete 5 unique levels',
    rewardCoins: 75,
    target: 5,
    metric: 'levelsCompleted',
  },
  {
    id: 'world_one_master',
    title: 'Tenfold Clarity',
    description: 'Complete 10 unique levels',
    rewardCoins: 150,
    target: 10,
    metric: 'levelsCompleted',
  },
  {
    id: 'pour_artisan',
    title: 'Liquid Flow',
    description: 'Perform 100 valid pours',
    rewardCoins: 60,
    target: 100,
    metric: 'totalPours',
  },
  {
    id: 'speed_alchemist',
    title: 'Beat the Clock',
    description: 'Win 3 levels in Time Challenge Mode',
    rewardCoins: 100,
    target: 3,
    metric: 'timeModeWins',
  },
  {
    id: 'precision_master',
    title: 'Every Drop Counts',
    description: 'Win 3 levels in Limited Moves Mode',
    rewardCoins: 100,
    target: 3,
    metric: 'movesModeWins',
  },
  {
    id: 'style_collector',
    title: 'Glass Collector',
    description: 'Unlock 3 customization items',
    rewardCoins: 90,
    target: 3,
    metric: 'itemsUnlocked',
  },
  {
    id: 'daily_devotee',
    title: 'Daily Ritual',
    description: 'Claim 2 daily rewards',
    rewardCoins: 80,
    target: 2,
    metric: 'dailyClaims',
  },
];

export const GAMEPLAY_TIPS: string[] = [
  'Only matching top colors—or an empty bottle—can receive a pour.',
  'Pouring moves all connected matching layers at once when space allows.',
  'Keep at least one empty bottle open as a temporary workspace for tricky layers.',
  'Stuck on a tough bottle? Use Hint to reveal a verified winning next move.',
  'Extra Bottle adds a spare glass vessel whenever you need breathing room.',
  'Enable Colorblind Symbols in Settings for high-contrast geometric layer markers.',
  'Switch to Limited Moves or Time Challenge for higher coin bonuses!',
];
