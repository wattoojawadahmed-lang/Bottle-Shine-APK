/**
 * Future Online & Monetization Service Contracts
 * ---------------------------------------------------------------------------
 * Prepared interfaces for upcoming integrations:
 * - Rewarded Video Ads & Banner Ads (AdMob / Web Ad SDK)
 * - Google Sign-In & Cloud Progress Sync
 * - Global Leaderboards
 * - Live Online Events & Push Notifications
 *
 * These services remain inactive in offline-first builds until configured.
 */

export interface AdServiceAdapter {
  readonly isConfigured: boolean;
  showRewardedAd(placement: 'extra_bottle' | 'double_coins' | 'free_hint'): Promise<{ rewarded: boolean }>;
  showBanner(position: 'bottom'): void;
  hideBanner(): void;
}

export interface CloudSyncAdapter {
  readonly isAuthenticated: boolean;
  signInWithGoogle(): Promise<{ ok: boolean; userId?: string }>;
  syncProgress(serializedSave: string): Promise<{ syncedAt: number }>;
}

export interface LeaderboardEntry {
  rank: number;
  playerName: string;
  highestLevel: number;
  starsTotal: number;
}

export interface LeaderboardAdapter {
  readonly isAvailable: boolean;
  fetchTopPlayers(limit: number): Promise<LeaderboardEntry[]>;
}

export const futureAdService: AdServiceAdapter = {
  isConfigured: false,
  async showRewardedAd() {
    return { rewarded: false };
  },
  showBanner() {},
  hideBanner() {},
};

export const futureCloudSyncService: CloudSyncAdapter = {
  isAuthenticated: false,
  async signInWithGoogle() {
    return { ok: false };
  },
  async syncProgress() {
    return { syncedAt: 0 };
  },
};

export const futureLeaderboardService: LeaderboardAdapter = {
  isAvailable: false,
  async fetchTopPlayers() {
    return [];
  },
};
