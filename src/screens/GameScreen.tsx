import React, { useState, useCallback, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Alert, SafeAreaView, StatusBar, Platform,
  Dimensions,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import TubeComponent from '../components/TubeComponent';
import WinModal from '../components/WinModal';
import { useRewardedAd } from '../hooks/useAds';
import {
  Tube, generateLevel, canPour, pourWater, checkComplete, findHint,
} from '../game/logic';

const STATUS_BAR_HEIGHT = Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0;

interface Props {
  level: number;
  cash: number;
  onNextLevel: () => void;
  onShowAd: () => void;
  onSaveProgress: (level: number) => void;
  onHome: () => void;
}

export default function GameScreen({ level, cash, onNextLevel, onShowAd, onSaveProgress, onHome }: Props) {
  const [tubes, setTubes]               = useState<Tube[]>([]);
  const [selected, setSelected]         = useState<number | null>(null);
  const [moves, setMoves]               = useState(0);
  const [history, setHistory]           = useState<Tube[][]>([]);
  const [hints, setHints]               = useState(3);
  const [winVisible, setWinVisible]     = useState(false);
  const [initialTubes, setInitialTubes] = useState<Tube[]>([]);

  const { showAd: showRewardedAd } = useRewardedAd(() => {
    setHints(h => h + 3);
  });

  useEffect(() => { initLevel(); }, [level]);

  function initLevel() {
    const newTubes = generateLevel(level);
    setTubes(newTubes);
    setInitialTubes(newTubes.map(t => [...t]));
    setSelected(null); setMoves(0); setHistory([]); setWinVisible(false);
  }

  const handleTubePress = useCallback((idx: number) => {
    if (winVisible) return;
    if (selected === null) {
      if (tubes[idx].length === 0) return;
      setSelected(idx);
      Haptics.selectionAsync();
    } else {
      if (selected === idx) { setSelected(null); return; }
      if (canPour(tubes[selected], tubes[idx])) {
        setHistory(prev => [...prev, tubes.map(t => [...t])]);
        const newTubes = pourWater(tubes, selected, idx);
        setTubes(newTubes);
        setMoves(prev => prev + 1);
        setSelected(null);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        if (checkComplete(newTubes)) {
          setTimeout(() => {
            try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); } catch {}
            setWinVisible(true);
          }, 400);
        }
      } else {
        try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); } catch {}
        setSelected(idx);
      }
    }
  }, [selected, tubes, winVisible]);

  function handleUndo() {
    if (history.length === 0) return;
    setTubes(history[history.length - 1]);
    setHistory(h => h.slice(0, -1));
    setMoves(m => Math.max(0, m - 1));
    setSelected(null);
  }

  function handleHint() {
    if (hints <= 0) {
      Alert.alert('힌트 없음', '광고를 보고 힌트를 충전하세요!', [
        { text: '광고 보기', onPress: () => { showRewardedAd(); } },
        { text: '취소' },
      ]);
      return;
    }
    const hint = findHint(tubes);
    if (hint) {
      setSelected(hint[0]);
      setHints(h => h - 1);
      try { Haptics.selectionAsync(); } catch {}
    } else {
      Alert.alert('막혔어요!', '되돌리기를 사용해보세요.');
    }
  }

  function handleAddTube() {
    showRewardedAd();
  }

  function handleNextLevel() {
    onSaveProgress(level + 1);
    onShowAd();
    onNextLevel();
  }

  function handleReplay() {
    setWinVisible(false);
    setTubes(initialTubes.map(t => [...t]));
    setSelected(null); setMoves(0); setHistory([]);
  }

  const half = Math.ceil(tubes.length / 2);
  const topRow    = tubes.slice(0, half);
  const bottomRow = tubes.slice(half);

  return (
    <View style={[styles.container, { paddingTop: STATUS_BAR_HEIGHT }]}>
      <StatusBar barStyle="dark-content" backgroundColor="#F4F9FF" />
      <SafeAreaView style={{ flex: 1 }}>

        {/* ── 헤더 ── */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onHome} style={styles.headerIconBtn}>
            <MaterialCommunityIcons name="chevron-left" size={22} color="#1E293B" />
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <Text style={styles.headerStage}>Stage {level}</Text>
            <Text style={styles.headerSub}>보상 상자까지 {3 - ((level - 1) % 3)}칸</Text>
          </View>

          <View style={styles.cashPill}>
            <View style={styles.cashCircle}>
              <Text style={styles.cashCircleText}>C</Text>
            </View>
            <Text style={styles.cashNum}>{cash.toLocaleString()}</Text>
          </View>
        </View>

        {/* ── 게임 영역 ── */}
        <View style={styles.gameArea}>
          <View style={styles.row}>
            {topRow.map((tube, i) => (
              <TubeComponent
                key={i}
                tube={tube}
                isSelected={selected === i}
                onPress={() => handleTubePress(i)}
              />
            ))}
          </View>
          <View style={styles.row}>
            {bottomRow.map((tube, i) => (
              <TubeComponent
                key={i + half}
                tube={tube}
                isSelected={selected === i + half}
                onPress={() => handleTubePress(i + half)}
              />
            ))}
          </View>
        </View>

        {/* ── 하단 툴바 시트 ── */}
        <View style={styles.toolSheet}>
          <View style={styles.toolRow}>
            {/* 되돌리기 */}
            <TouchableOpacity
              style={styles.toolItem}
              onPress={handleUndo}
              disabled={history.length === 0}
              activeOpacity={0.7}
            >
              <View style={[styles.toolBtn, history.length === 0 && styles.toolBtnDisabled]}>
                <MaterialCommunityIcons name="undo" size={24} color={history.length === 0 ? '#CBD5E1' : '#334155'} />
                <View style={styles.countBadge}>
                  <Text style={styles.countBadgeText}>{history.length}</Text>
                </View>
              </View>
              <Text style={styles.toolLabel}>되돌리기</Text>
            </TouchableOpacity>

            {/* 물병 추가 (AD) */}
            <TouchableOpacity style={styles.toolItem} onPress={handleAddTube} activeOpacity={0.7}>
              <View style={styles.toolBtn}>
                <MaterialCommunityIcons name="plus-circle-outline" size={24} color="#334155" />
                <View style={[styles.countBadge, styles.adBadge]}>
                  <Text style={[styles.countBadgeText, { color: '#fff' }]}>AD</Text>
                </View>
              </View>
              <Text style={styles.toolLabel}>물병 추가</Text>
            </TouchableOpacity>

            {/* 힌트 */}
            <TouchableOpacity style={styles.toolItem} onPress={handleHint} activeOpacity={0.7}>
              <View style={[styles.toolBtn, hints === 0 && styles.toolBtnDisabled]}>
                <MaterialCommunityIcons name="lightbulb-outline" size={24} color={hints === 0 ? '#CBD5E1' : '#334155'} />
                <View style={styles.countBadge}>
                  <Text style={styles.countBadgeText}>{hints}</Text>
                </View>
              </View>
              <Text style={styles.toolLabel}>힌트</Text>
            </TouchableOpacity>
          </View>
        </View>

      </SafeAreaView>

      <WinModal
        visible={winVisible}
        level={level}
        moves={moves}
        onNext={handleNextLevel}
        onReplay={handleReplay}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F9FF' },

  // 헤더
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#EFF6FF',
  },
  headerIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerStage: { color: '#3B82F6', fontSize: 11, fontWeight: '900', letterSpacing: 2, textTransform: 'uppercase' },
  headerSub:   { color: '#0F172A', fontSize: 13, fontWeight: '800', marginTop: 1 },
  cashPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F1F5F9',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  cashCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#FBBF24',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cashCircleText: { color: '#fff', fontSize: 8, fontWeight: '900' },
  cashNum: { fontSize: 12, fontWeight: '900', color: '#334155' },

  // 게임 영역
  gameArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginVertical: 8,
  },

  // 툴 시트
  toolSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    paddingTop: 24,
    paddingBottom: Platform.OS === 'ios' ? 32 : 24,
    paddingHorizontal: 32,
    borderTopWidth: 1,
    borderTopColor: '#EFF6FF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 12,
  },
  toolRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toolItem: { alignItems: 'center', gap: 8 },
  toolBtn: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  toolBtnDisabled: { opacity: 0.4 },
  toolLabel: { fontSize: 11, fontWeight: '700', color: '#64748B' },
  countBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: '#fff',
  },
  adBadge: { backgroundColor: '#F59E0B' },
  countBadgeText: { color: '#fff', fontSize: 8, fontWeight: '900' },
});
