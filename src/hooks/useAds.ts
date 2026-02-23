import { useEffect, useRef, useState } from 'react';
import {
  InterstitialAd,
  RewardedAd,
  AdEventType,
  RewardedAdEventType,
  TestIds,
  MobileAds,
} from 'react-native-google-mobile-ads';

const REAL_IDS = {
  interstitial: 'ca-app-pub-7044179546270679/1581585370',
  rewarded: 'ca-app-pub-7044179546270679/7972238486',
};

const IS_TEST = false;

const INTERSTITIAL_ID = IS_TEST ? TestIds.INTERSTITIAL : REAL_IDS.interstitial;
const REWARDED_ID = IS_TEST ? TestIds.REWARDED : REAL_IDS.rewarded;

export function useInitAds() {
  useEffect(() => {
    MobileAds().initialize().catch(() => {});
  }, []);
}

export function useInterstitialAd() {
  const adRef = useRef<InterstitialAd | null>(null);
  const loadedRef = useRef(false);

  useEffect(() => {
    loadAd();
  }, []);

  function loadAd() {
    const ad = InterstitialAd.createForAdRequest(INTERSTITIAL_ID);
    ad.addAdEventListener(AdEventType.LOADED, () => { loadedRef.current = true; });
    ad.addAdEventListener(AdEventType.CLOSED, () => { loadedRef.current = false; loadAd(); });
    ad.load();
    adRef.current = ad;
  }

  async function showAd(): Promise<void> {
    if (!adRef.current || !loadedRef.current) return;
    return new Promise((resolve) => {
      adRef.current!.addAdEventListener(AdEventType.CLOSED, () => resolve());
      adRef.current!.show();
    });
  }

  return { showAd };
}

export function useRewardedAd(onRewarded: () => void) {
  const adRef = useRef<RewardedAd | null>(null);
  const loadedRef = useRef(false);

  useEffect(() => {
    loadAd();
  }, []);

  function loadAd() {
    const ad = RewardedAd.createForAdRequest(REWARDED_ID);
    ad.addAdEventListener(RewardedAdEventType.LOADED, () => { loadedRef.current = true; });
    ad.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => { onRewarded(); });
    ad.addAdEventListener(AdEventType.CLOSED, () => { loadedRef.current = false; loadAd(); });
    ad.load();
    adRef.current = ad;
  }

  function showAd(): boolean {
    if (!adRef.current || !loadedRef.current) return false;
    adRef.current.show();
    return true;
  }

  return { showAd };
}
