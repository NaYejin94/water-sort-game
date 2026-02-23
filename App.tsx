import React, { useState, useEffect } from 'react';
import HomeScreen from './src/screens/HomeScreen';
import GameScreen from './src/screens/GameScreen';
import { useProgress } from './src/hooks/useProgress';
import { useInterstitialAd } from './src/hooks/useAds';
import { View, ActivityIndicator } from 'react-native';
import { THEME } from './src/constants/colors';
import mobileAds from 'react-native-google-mobile-ads';

type Screen = 'home' | 'game';

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [adsReady, setAdsReady] = useState(false);
  const { progress, loaded, saveProgress } = useProgress();
  const { showAd } = useInterstitialAd();

  useEffect(() => {
    mobileAds()
      .initialize()
      .then(() => setAdsReady(true))
      .catch(() => setAdsReady(true)); // 광고 초기화 실패해도 게임은 실행
  }, []);

  async function handleShowAd() {
    if (adsReady) {
      await showAd();
    }
  }

  function handleNextLevel() {
    // 레벨 전환은 onSaveProgress가 progress를 업데이트하면 자동으로 됨
  }

  if (!loaded) {
    return (
      <View style={{ flex: 1, backgroundColor: THEME.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color="#fff" size="large" />
      </View>
    );
  }

  if (screen === 'home') {
    return (
      <HomeScreen
        currentLevel={progress.currentLevel}
        onStart={() => setScreen('game')}
      />
    );
  }

  return (
    <GameScreen
      level={progress.currentLevel}
      onNextLevel={handleNextLevel}
      onShowAd={handleShowAd}
      onSaveProgress={saveProgress}
    />
  );
}
