import { useEffect, useRef } from 'react';
import {
  InterstitialAd,
  RewardedAd,
  AdEventType,
  RewardedAdEventType,
  TestIds,
} from 'react-native-google-mobile-ads';

// 실제 광고 ID
const REAL_IDS = {
  interstitial: 'ca-app-pub-7044179546270679/1581585370',
  rewarded: 'ca-app-pub-7044179546270679/7972238486',
};

// 개발 중에는 테스트 ID 사용, 출시 시 false로 변경
const IS_TEST = false;

const INTERSTITIAL_ID = IS_TEST ? TestIds.INTERSTITIAL : REAL_IDS.interstitial;
const REWARDED_ID = IS_TEST ? TestIds.REWARDED : REAL_IDS.rewarded;

export function useInterstitialAd() {
  const adRef = useRef<InterstitialAd | null>(null);
  const loadedRef = useRef(false);

  useEffect(() => {
    loadAd();
  }, []);

  function loadAd() {
    const ad = InterstitialAd.createForAdRequest(INTERSTITIAL_ID, {
      requestNonPersonalizedAdsOnly: false,
    });

    ad.addAdEventListener(AdEventType.LOADED, () => {
      loadedRef.current = true;
    });

    ad.addAdEventListener(AdEventType.CLOSED, () => {
      loadedRef.current = false;
      loadAd(); // 다음 광고 미리 로드
    });

    ad.load();
    adRef.current = ad;
  }

  function showAd(): Promise<void> {
    return new Promise((resolve) => {
      if (!adRef.current || !loadedRef.current) {
        resolve();
        return;
      }

      adRef.current.addAdEventListener(AdEventType.CLOSED, () => resolve());
      adRef.current.show();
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
    const ad = RewardedAd.createForAdRequest(REWARDED_ID, {
      requestNonPersonalizedAdsOnly: false,
    });

    ad.addAdEventListener(RewardedAdEventType.LOADED, () => {
      loadedRef.current = true;
    });

    ad.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => {
      onRewarded();
    });

    ad.addAdEventListener(AdEventType.CLOSED, () => {
      loadedRef.current = false;
      loadAd();
    });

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
