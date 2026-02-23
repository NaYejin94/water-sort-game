import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  StatusBar,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import TubeComponent from '../components/TubeComponent';
import WinModal from '../components/WinModal';
import { useRewardedAd } from '../hooks/useAds';
import {
  Tube,
  generateLevel,
  canPour,
  pourWater,
  checkComplete,
  findHint,
} from '../game/logic';
import { THEME } from '../constants/colors';

interface Props {
  level: number;
  onNextLevel: () => void;
  onShowAd: () => void;
  onSaveProgress: (level: number) => void;
  onHome: () => void;
}

export default function GameScreen({ level, onNextLevel, onShowAd, onSaveProgress, onHome }: Props) {
  const [tubes, setTubes] = useState<Tube[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [history, setHistory] = useState<Tube[][]>([]);
  const [hints, setHints] = useState(3);
  const [winVisible, setWinVisible] = useState(false);
  const [initialTubes, setInitialTubes] = useState<Tube[]>([]);

  const { showAd: showRewardedAd } = useRewardedAd(() => {
    setHints(h => h + 3);
  });

  useEffect(() => {
    initLevel();
  }, [level]);

  function initLevel() {
    const newTubes = generateLevel(level);
    setTubes(newTubes);
    setInitialTubes(newTubes.map(t => [...t]));
    setSelected(null);
    setMoves(0);
    setHistory([]);
    setWinVisible(false);
  }

  const handleTubePress = useCallback(
    (idx: number) => {
      if (winVisible) return;

      if (selected === null) {
        if (tubes[idx].length === 0) return;
        setSelected(idx);
        Haptics.selectionAsync();
      } else {
        if (selected === idx) {
          setSelected(null);
          return;
        }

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
    },
    [selected, tubes, moves, winVisible]
  );

  function handleUndo() {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setTubes(prev);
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

  function handleRestart() {
    Alert.alert('다시 시작', '이 레벨을 처음부터 다시 시작할까요?', [
      { text: '취소' },
      {
        text: '확인', onPress: () => {
          setTubes(initialTubes.map(t => [...t]));
          setSelected(null);
          setMoves(0);
          setHistory([]);
        },
      },
    ]);
  }

  function handleNextLevel() {
    onSaveProgress(level + 1);
    onShowAd();
    onNextLevel();
  }

  function handleReplay() {
    setWinVisible(false);
    setTubes(initialTubes.map(t => [...t]));
    setSelected(null);
    setMoves(0);
    setHistory([]);
  }

  const half = Math.ceil(tubes.length / 2);
  const topRow = tubes.slice(0, half);
  const bottomRow = tubes.slice(half);

  return (
    <View style={styles.root}>
      <LinearGradient colors={THEME.gradientColors} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />

        <View style={styles.header}>
          <TouchableOpacity onPress={onHome} style={styles.homeBtn}>
            <Text style={styles.homeBtnText}>🏠</Text>
          </TouchableOpacity>
          <Text style={styles.level}>Level {level}</Text>
          <Text style={styles.moves}>{moves}번</Text>
        </View>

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

        <View style={styles.buttons}>
          <TouchableOpacity
            style={[styles.btn, history.length === 0 && styles.btnDisabled]}
            onPress={handleUndo}
            disabled={history.length === 0}
          >
            <Text style={styles.btnText}>↩ 되돌리기</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.btn} onPress={handleHint}>
            <Text style={styles.btnText}>💡 힌트 ({hints})</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.btn} onPress={handleRestart}>
            <Text style={styles.btnText}>↺ 다시시작</Text>
          </TouchableOpacity>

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
  root: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
  },
  level: {
    color: THEME.text,
    fontSize: 22,
    fontWeight: 'bold',
  },
  moves: {
    color: THEME.subText,
    fontSize: 18,
  },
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
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    paddingBottom: 36,
    paddingTop: 12,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  btn: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  btnDisabled: {
    opacity: 0.3,
  },
  btnText: {
    color: THEME.text,
    fontSize: 13,
    fontWeight: '600',
  },
  homeBtn: {
    padding: 4,
  },
  homeBtnText: {
    fontSize: 22,
  },
});
