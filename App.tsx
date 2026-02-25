import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Platform, StatusBar, ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import HomeScreen from './src/screens/HomeScreen';
import GameScreen from './src/screens/GameScreen';
import { useProgress } from './src/hooks/useProgress';
import { useInitAds, useInterstitialAd } from './src/hooks/useAds';

type Tab = 'home' | 'shop' | 'rank' | 'my';

const NAV_BOTTOM = Platform.OS === 'ios' ? 28 : 16;
export const NAV_H = Platform.OS === 'ios' ? 108 : 92;

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [inGame,    setInGame]    = useState(false);
  const [cash,      setCash]      = useState(2450);

  const { progress, loaded, saveProgress } = useProgress();

  useInitAds();
  const { showAd } = useInterstitialAd();

  async function handleShowAd() {
    try { await showAd(); } catch {}
  }

  if (!loaded) {
    return (
      <View style={{ flex: 1, backgroundColor: '#F0F7FF', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color="#3B82F6" size="large" />
      </View>
    );
  }

  // 게임 화면 (탭바 없음)
  if (inGame) {
    return (
      <GameScreen
        level={progress.currentLevel}
        cash={cash}
        onNextLevel={() => {}}
        onShowAd={handleShowAd}
        onSaveProgress={saveProgress}
        onHome={() => setInGame(false)}
      />
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#F0F7FF' }}>
      <StatusBar barStyle="dark-content" backgroundColor="#F0F7FF" />

      {/* 탭 콘텐츠 */}
      {activeTab === 'home' && (
        <HomeScreen
          currentLevel={progress.currentLevel}
          cash={cash}
          onStart={() => setInGame(true)}
          navHeight={NAV_H}
        />
      )}
      {(activeTab === 'shop' || activeTab === 'rank' || activeTab === 'my') && (
        <ComingSoon tab={activeTab} onHome={() => setActiveTab('home')} />
      )}

      {/* 하단 pill 탭바 */}
      <BottomNav
        activeTab={activeTab}
        onTabPress={setActiveTab}
        onFABPress={() => setInGame(true)}
      />
    </View>
  );
}

function ComingSoon({ tab, onHome }: { tab: Tab; onHome: () => void }) {
  const label = tab === 'shop' ? '기프트숍' : tab === 'rank' ? '랭킹' : '마이페이지';
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 32 }}>
      <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' }}>
        <MaterialCommunityIcons name="clock-outline" size={36} color="#BFDBFE" />
      </View>
      <Text style={{ fontSize: 18, fontWeight: '900', color: '#0F172A' }}>{label} 준비 중</Text>
      <Text style={{ fontSize: 14, color: '#94A3B8', textAlign: 'center', lineHeight: 22 }}>
        더 좋은 기능을 준비하고 있어요.{'\n'}포인트를 미리 모아두세요!
      </Text>
      <TouchableOpacity
        onPress={onHome}
        style={{ marginTop: 8, backgroundColor: '#2563EB', borderRadius: 16, paddingHorizontal: 28, paddingVertical: 12 }}
      >
        <Text style={{ color: '#fff', fontWeight: '900', fontSize: 14 }}>퍼즐 풀러 가기</Text>
      </TouchableOpacity>
    </View>
  );
}

function BottomNav({
  activeTab, onTabPress, onFABPress,
}: {
  activeTab: Tab;
  onTabPress: (t: Tab) => void;
  onFABPress: () => void;
}) {
  return (
    <View style={navStyles.outerWrap} pointerEvents="box-none">
      {/* FAB */}
      <View style={navStyles.fabWrap}>
        <TouchableOpacity style={navStyles.fab} onPress={onFABPress} activeOpacity={0.85}>
          <MaterialCommunityIcons name="water" size={28} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Pill 탭바 */}
      <View style={navStyles.pill}>
        <TabItem icon="home-outline"     activeIcon="home"       label="Lobby"
          active={activeTab === 'home'}  onPress={() => onTabPress('home')} />
        <TabItem icon="gift-outline"     activeIcon="gift"       label="Shop"
          active={activeTab === 'shop'}  onPress={() => onTabPress('shop')} />

        {/* FAB 자리 */}
        <View style={{ width: 56 }} />

        <TabItem icon="trophy-outline"   activeIcon="trophy"     label="Rank"
          active={activeTab === 'rank'}  onPress={() => onTabPress('rank')} />
        <TabItem icon="account-outline"  activeIcon="account"    label="My"
          active={activeTab === 'my'}    onPress={() => onTabPress('my')} />
      </View>
    </View>
  );
}

function TabItem({ icon, activeIcon, label, active, onPress }: {
  icon: string; activeIcon: string; label: string; active: boolean; onPress: () => void;
}) {
  return (
    <TouchableOpacity style={navStyles.tabBtn} onPress={onPress} activeOpacity={0.7}>
      <MaterialCommunityIcons
        name={(active ? activeIcon : icon) as any}
        size={22}
        color={active ? '#2563EB' : '#CBD5E1'}
      />
      <Text style={[navStyles.tabLabel, active && navStyles.tabLabelActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

const navStyles = StyleSheet.create({
  outerWrap: {
    position: 'absolute',
    bottom: NAV_BOTTOM,
    left: 16,
    right: 16,
    alignItems: 'center',
  },
  fabWrap: {
    zIndex: 10,
    marginBottom: -10,
  },
  fab: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
    borderWidth: 4,
    borderColor: '#fff',
  },
  pill: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 32,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.08,
    shadowRadius: 40,
    elevation: 16,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 2,
  },
  tabLabel: { fontSize: 10, color: '#CBD5E1', fontWeight: '600' },
  tabLabelActive: { color: '#2563EB', fontWeight: '800' },
});
