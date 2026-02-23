// 웹에서는 광고 미지원 - mock
export function useInitAds() {}

export function useInterstitialAd() {
  return { showAd: async () => {} };
}

export function useRewardedAd(onRewarded: () => void) {
  return { showAd: () => false };
}
