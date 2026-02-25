import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, SafeAreaView, StatusBar, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const STATUS_BAR_HEIGHT = Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0;

interface Props {
  currentLevel: number;
  cash: number;
  onStart: () => void;
  navHeight: number;
}

const DAILY_MISSIONS = [
  { title: '10 스테이지 클리어', reward: '50C', progress: 7, target: 10 },
  { title: '아이템 3회 사용',    reward: '30C', progress: 3, target: 3  },
];

/** 미니 튜브 미리보기 */
function MiniTube({ colors, active }: { colors: string[]; active?: boolean }) {
  const segments = [
    colors[2] ?? null,
    colors[1] ?? null,
    colors[0] ?? null,
    null,
  ];
  return (
    <View style={[styles.tubeWrap, active && styles.tubeWrapActive]}>
      {segments.map((color, i) => (
        <View
          key={i}
          style={[styles.tubeSegment, color ? { backgroundColor: color } : { backgroundColor: 'transparent' }]}
        />
      ))}
    </View>
  );
}

export default function HomeScreen({ currentLevel, cash, onStart, navHeight }: Props) {
  const bossStagesLeft = 3 - ((currentLevel - 1) % 3);

  return (
    <View style={[styles.container, { paddingTop: STATUS_BAR_HEIGHT }]}>
      <StatusBar barStyle="dark-content" backgroundColor="#F0F7FF" />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: navHeight + 16 }}
        >
          {/* ── 헤더 ── */}
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTag}>Color Sort Puzzle</Text>
              <Text style={styles.headerTitle}>워터캐시</Text>
            </View>
            <View style={styles.cashPill}>
              <View style={styles.cashCircle}>
                <Text style={styles.cashCircleText}>W</Text>
              </View>
              <Text style={styles.cashNum}>{cash.toLocaleString()}</Text>
              <MaterialCommunityIcons name="plus-circle-outline" size={14} color="#93C5FD" />
            </View>
          </View>

          {/* ── 크로스 프로모 배너 (힐링다이아) ── */}
          <View style={styles.bannerWrap}>
            <LinearGradient
              colors={['#7C3AED', '#4F46E5']}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={styles.banner}
            >
              <View>
                <View style={styles.bannerTagRow}>
                  <MaterialCommunityIcons name="diamond-stone" size={11} color="rgba(216,180,254,0.9)" />
                  <Text style={styles.bannerTagText}>New Open</Text>
                </View>
                <Text style={styles.bannerTitle}>{'힐링 보석십자수\n지금 하러 가기'}</Text>
              </View>
              <TouchableOpacity style={styles.bannerBtn}>
                <Text style={styles.bannerBtnText}>이동하기</Text>
              </TouchableOpacity>
              <MaterialCommunityIcons
                name="diamond-stone"
                size={90}
                color="rgba(255,255,255,0.08)"
                style={styles.bannerDeco}
              />
            </LinearGradient>
          </View>

          {/* ── 현재 레벨 카드 ── */}
          <View style={styles.levelCardWrap}>
            <View style={styles.levelCard}>
              {/* 배경 장식 */}
              <MaterialCommunityIcons
                name="water"
                size={120}
                color="#EFF6FF"
                style={styles.levelCardDeco}
              />
              <Text style={styles.levelStage}>Stage {currentLevel}</Text>
              <Text style={styles.levelTitle}>시원한 바다의 색</Text>

              {/* 미니 튜브 미리보기 */}
              <View style={styles.tubeRow}>
                <MiniTube colors={['#60A5FA', '#93C5FD', '#BFDBFE']} active />
                <MiniTube colors={['#3B82F6', '#F87171']} />
                <MiniTube colors={['#F87171', '#60A5FA', '#3B82F6']} />
                <MiniTube colors={[]} />
              </View>

              {/* 플레이 버튼 */}
              <TouchableOpacity style={styles.playBtn} onPress={onStart} activeOpacity={0.85}>
                <MaterialCommunityIcons name="play" size={20} color="#fff" />
                <Text style={styles.playBtnText}>플레이 시작</Text>
              </TouchableOpacity>

              <View style={styles.bossRow}>
                <MaterialCommunityIcons name="trophy" size={13} color="#FBBF24" />
                <Text style={styles.bossText}>
                  보스 스테이지까지 <Text style={styles.bossNum}>{bossStagesLeft}단계</Text> 남음
                </Text>
              </View>
            </View>
          </View>

          {/* ── 오늘의 보너스 ── */}
          <View style={styles.missionSection}>
            <Text style={styles.sectionTitle}>오늘의 보너스</Text>
            <View style={styles.missionList}>
              {DAILY_MISSIONS.map((task, i) => {
                const done = task.progress >= task.target;
                return (
                  <View
                    key={i}
                    style={[styles.missionCard, done && styles.missionCardDone]}
                  >
                    <View style={[styles.missionIcon, done && styles.missionIconDone]}>
                      <MaterialCommunityIcons
                        name="lightning-bolt"
                        size={20}
                        color={done ? '#94A3B8' : '#3B82F6'}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.missionTitle, done && styles.missionTitleDone]}>
                        {task.title}
                      </Text>
                      <Text style={styles.missionReward}>보상: {task.reward}</Text>
                    </View>
                    <Text style={[styles.missionProgress, done && styles.missionProgressDone]}>
                      {task.progress}/{task.target}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F7FF' },

  // 헤더
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 14,
  },
  headerTag: {
    fontSize: 10,
    fontWeight: '800',
    color: '#3B82F6',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: -0.5,
  },
  cashPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#DBEAFE',
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  cashCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cashCircleText: { color: '#fff', fontSize: 9, fontWeight: '900' },
  cashNum: { fontSize: 14, fontWeight: '900', color: '#1E293B' },

  // 배너
  bannerWrap: { paddingHorizontal: 20, marginTop: 8, marginBottom: 4 },
  banner: {
    height: 112,
    borderRadius: 24,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  bannerTagRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 6 },
  bannerTagText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  bannerTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '900',
    lineHeight: 22,
  },
  bannerBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  bannerBtnText: { color: '#fff', fontSize: 12, fontWeight: '800' },
  bannerDeco: { position: 'absolute', right: -16, bottom: -16 },

  // 레벨 카드
  levelCardWrap: { paddingHorizontal: 20, marginTop: 20 },
  levelCard: {
    backgroundColor: '#fff',
    borderRadius: 36,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 6,
    overflow: 'hidden',
  },
  levelCardDeco: { position: 'absolute', left: -30, top: -20 },
  levelStage: {
    fontSize: 11,
    fontWeight: '900',
    color: '#3B82F6',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  levelTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#0F172A',
    marginBottom: 24,
    letterSpacing: -0.5,
  },

  // 미니 튜브
  tubeRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  tubeWrap: {
    width: 44,
    height: 88,
    borderRadius: 22,
    backgroundColor: '#F8FAFC',
    borderWidth: 3,
    borderColor: '#fff',
    overflow: 'hidden',
    flexDirection: 'column-reverse',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  tubeWrapActive: {
    borderColor: '#BFDBFE',
    shadowColor: '#3B82F6',
    shadowOpacity: 0.2,
  },
  tubeSegment: {
    width: '100%',
    height: '25%',
  },

  // 플레이 버튼
  playBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#2563EB',
    borderRadius: 20,
    paddingVertical: 16,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
    marginBottom: 14,
  },
  playBtnText: { color: '#fff', fontSize: 17, fontWeight: '900' },

  bossRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  bossText: { color: '#94A3B8', fontSize: 12, fontWeight: '600' },
  bossNum: { color: '#3B82F6', fontWeight: '800' },

  // 미션
  missionSection: { paddingHorizontal: 20, marginTop: 28 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0F172A',
    marginBottom: 14,
  },
  missionList: { gap: 10 },
  missionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: '#DBEAFE',
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  missionCardDone: { backgroundColor: '#F8FAFC', borderColor: '#F1F5F9', opacity: 0.7 },
  missionIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  missionIconDone: { backgroundColor: '#F1F5F9' },
  missionTitle: { fontSize: 14, fontWeight: '700', color: '#1E293B', marginBottom: 2 },
  missionTitleDone: { color: '#94A3B8' },
  missionReward: { fontSize: 11, fontWeight: '600', color: '#94A3B8' },
  missionProgress: { fontSize: 12, fontWeight: '900', color: '#3B82F6' },
  missionProgressDone: { color: '#94A3B8' },
});
