import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { THEME } from '../constants/colors';

interface Props {
  currentLevel: number;
  onStart: () => void;
}

export default function HomeScreen({ currentLevel, onStart }: Props) {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.content}>
        <Text style={styles.title}>💧 Water Sort</Text>
        <Text style={styles.subtitle}>색깔별로 물을 정렬해보세요!</Text>

        <View style={styles.levelBadge}>
          <Text style={styles.levelLabel}>현재 레벨</Text>
          <Text style={styles.levelNum}>{currentLevel}</Text>
        </View>

        <TouchableOpacity style={styles.startBtn} onPress={onStart}>
          <Text style={styles.startBtnText}>
            {currentLevel === 1 ? '게임 시작' : '이어하기'}
          </Text>
        </TouchableOpacity>

        <View style={styles.howTo}>
          <Text style={styles.howToTitle}>게임 방법</Text>
          <Text style={styles.howToText}>1. 튜브를 탭해서 선택하세요</Text>
          <Text style={styles.howToText}>2. 다른 튜브를 탭해서 물을 붓습니다</Text>
          <Text style={styles.howToText}>3. 같은 색끼리만 부을 수 있어요</Text>
          <Text style={styles.howToText}>4. 모든 튜브를 한 색으로 채우면 클리어!</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: THEME.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: THEME.subText,
    marginBottom: 48,
  },
  levelBadge: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
    paddingHorizontal: 40,
    paddingVertical: 20,
    alignItems: 'center',
    marginBottom: 32,
  },
  levelLabel: {
    color: THEME.subText,
    fontSize: 14,
    marginBottom: 4,
  },
  levelNum: {
    color: THEME.text,
    fontSize: 52,
    fontWeight: 'bold',
  },
  startBtn: {
    backgroundColor: THEME.button,
    paddingVertical: 16,
    paddingHorizontal: 64,
    borderRadius: 30,
    marginBottom: 48,
  },
  startBtnText: {
    color: THEME.buttonText,
    fontSize: 18,
    fontWeight: 'bold',
  },
  howTo: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 16,
    padding: 20,
    width: '100%',
  },
  howToTitle: {
    color: THEME.text,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  howToText: {
    color: THEME.subText,
    fontSize: 14,
    lineHeight: 24,
  },
});
