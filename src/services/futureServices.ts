
import { Capacitor } from '@capacitor/core';
import {
  AdMob,
  AdmobConsentStatus,
  BannerAdSize,
  BannerAdPosition,
} from '@capacitor-community/admob';

export interface AdServiceAdapter {
  readonly isConfigured: boolean;
  showRewardedAd(
    placement: 'extra_bottle' | 'double_coins' | 'free_hint'
  ): Promise<{ rewarded: boolean }>;
  showBanner(position: 'bottom'): Promise<void>;
  hideBanner(): Promise<void>;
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

const bannerAdId = import.meta.env.VITE_ADMOB_BANNER_ID || '';
const rewardedAdId = import.meta.env.VITE_ADMOB_REWARDED_ID || '';

let initializationPromise: Promise<boolean> | null = null;

async function ensureAdMobReady(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) {
    return false;
  }

  if (!initializationPromise) {
    initializationPromise = (async () => {
      try {
        let consentInfo = await AdMob.requestConsentInfo();

        if (
          consentInfo.isConsentFormAvailable &&
          consentInfo.status === AdmobConsentStatus.REQUIRED
        ) {
          consentInfo = await AdMob.showConsentForm();
        }

        if (!consentInfo.canRequestAds) {
          return false;
        }

        await AdMob.initialize();
        return true;
      } catch (error) {
        console.error('AdMob initialization failed:', error);
        return false;
      }
    })();
  }

  const ready = await initializationPromise;

  if (!ready) {
    initializationPromise = null;
  }

  return ready;
}

export const futureAdService: AdServiceAdapter = {
  isConfigured: Boolean(bannerAdId && rewardedAdId),

  async showBanner(position) {
    if (position !== 'bottom' || !bannerAdId) return;

    try {
      const ready = await ensureAdMobReady();
      if (!ready) return;

      await AdMob.showBanner({
        adId: bannerAdId,
        adSize: BannerAdSize.ADAPTIVE_BANNER,
        position: BannerAdPosition.BOTTOM_CENTER,
        margin: 0,
      });
    } catch (error) {
      console.error('Banner ad failed:', error);
    }
  },

  async hideBanner() {
    if (!Capacitor.isNativePlatform()) return;

    try {
      await AdMob.hideBanner();
    } catch (error) {
      console.error('Hide banner failed:', error);
    }
  },

  async showRewardedAd() {
    if (!rewardedAdId) {
      return { rewarded: false };
    }

    try {
      const ready = await ensureAdMobReady();
      if (!ready) return { rewarded: false };

      await AdMob.prepareRewardVideoAd({
        adId: rewardedAdId,
      });

      await AdMob.showRewardVideoAd();

      return { rewarded: true };
    } catch (error) {
      console.error('Rewarded ad failed:', error);
      return { rewarded: false };
    }
  },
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
