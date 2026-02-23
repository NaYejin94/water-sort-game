import React, { useState } from 'react';
import HomeScreen from './src/screens/HomeScreen';
import GameScreen from './src/screens/GameScreen';
import { useProgress } from './src/hooks/useProgress';
import { View, ActivityIndicator } from 'react-native';
import { THEME } from './src/constants/colors';

type Screen = 'home' | 'game';

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const { progress, loaded, saveProgress } = useProgress();

  function handleShowAd() {
    console.log('광고 노출 예정');
    // TODO: AdMob rewarded ad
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
