import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { THEME } from '../constants/colors';

interface Props {
  currentLevel: number;
  onStart: () => void;
}

export default function HomeScreen({ currentLevel, onStart }: Props) {
  const floatAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // 페이드인
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: false,
    }).start();

    // 타이틀 둥실둥실
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -10,
          duration: 2000,
          useNativeDriver: false,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: false,
        }),
      ])
    ).start();
  }, []);

  return (
    <LinearGradient colors={THEME.gradientColors} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" />

        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>

          {/* 타이틀 */}
          <Animated.View style={{ transform: [{ translateY: floatAnim }] }}>
            <Text style={styles.emoji}>💧</Text>
            <Text style={styles.title}>Water Sort</Text>
            <Text style={styles.subtitle}>색깔별로 물을 정렬해보세요</Text>
          </Animated.View>

          {/* 레벨 뱃지 */}
          <View style={styles.levelCard}>
            <LinearGradient
              colors={['rgba(108,99,255,0.4)', 'rgba(108,99,255,0.15)']}
              style={styles.levelGradient}
            >
              <Text style={styles.levelLabel}>현재 레벨</Text>
              <Text style={styles.levelNum}>{currentLevel}</Text>
            </LinearGradient>
          </View>

          {/* 시작 버튼 */}
          <TouchableOpacity onPress={onStart} activeOpacity={0.85}>
            <LinearGradient
              colors={['#6C63FF', '#9B59B6']}
              style={styles.startBtn}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.startBtnText}>
                {currentLevel === 1 ? '🎮  게임 시작' : '▶  이어하기'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* 게임 방법 */}
          <View style={styles.howTo}>
            <Text style={styles.howToTitle}>게임 방법</Text>
            {[
              '튜브를 탭해서 선택하세요',
              '다른 튜브를 탭해서 물을 붓습니다',
              '같은 색끼리만 부을 수 있어요',
              '모든 튜브를 한 색으로 채우면 클리어!',
            ].map((text, i) => (
              <View key={i} style={styles.howToRow}>
                <View style={styles.howToNum}>
                  <Text style={styles.howToNumText}>{i + 1}</Text>
                </View>
                <Text style={styles.howToText}>{text}</Text>
              </View>
            ))}
          </View>

        </Animated.View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    gap: 24,
  },
  emoji: {
    fontSize: 64,
    textAlign: 'center',
  },
  title: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 15,
    color: THEME.subText,
    textAlign: 'center',
    marginTop: 6,
  },
  levelCard: {
    width: '70%',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(108,99,255,0.4)',
  },
  levelGradient: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  levelLabel: {
    color: THEME.subText,
    fontSize: 13,
    letterSpacing: 1,
    marginBottom: 4,
  },
  levelNum: {
    color: '#fff',
    fontSize: 56,
    fontWeight: 'bold',
  },
  startBtn: {
    paddingVertical: 16,
    paddingHorizontal: 56,
    borderRadius: 30,
  },
  startBtnText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  howTo: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 18,
    width: '100%',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    gap: 10,
  },
  howToTitle: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  howToRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  howToNum: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(108,99,255,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  howToNumText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  howToText: {
    color: THEME.subText,
    fontSize: 13,
    flex: 1,
  },
});
