import React, { useState } from 'react';
import HomeScreen from './src/screens/HomeScreen';
import GameScreen from './src/screens/GameScreen';
import { useProgress } from './src/hooks/useProgress';
import { useInitAds, useInterstitialAd } from './src/hooks/useAds';
import { View, ActivityIndicator } from 'react-native';
import { THEME } from './src/constants/colors';

type Screen = 'home' | 'game';

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const { progress, loaded, saveProgress } = useProgress();

  useInitAds();
  const { showAd } = useInterstitialAd();

  async function handleShowAd() {
    try { await showAd(); } catch {}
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
      onNextLevel={() => {}}
      onShowAd={handleShowAd}
      onSaveProgress={saveProgress}
      onHome={() => setScreen('home')}
    />
  );
}
