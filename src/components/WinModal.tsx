import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { THEME } from '../constants/colors';

interface Props {
  visible: boolean;
  level: number;
  moves: number;
  onNext: () => void;
  onReplay: () => void;
}

function getStars(moves: number, colorCount: number): number {
  const perfect = colorCount * 2;
  if (moves <= perfect) return 3;
  if (moves <= perfect * 1.8) return 2;
  return 1;
}

export default function WinModal({ visible, level, moves, onNext, onReplay }: Props) {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const stars = getStars(moves, Math.min(3 + Math.floor(level / 5), 9));

  useEffect(() => {
    if (visible) {
      scaleAnim.setValue(0);
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 60,
        friction: 7,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <Animated.View style={[styles.card, { transform: [{ scale: scaleAnim }] }]}>
        <Text style={styles.emoji}>🎉</Text>
        <Text style={styles.title}>클리어!</Text>
        <Text style={styles.level}>Level {level}</Text>

        <View style={styles.stars}>
          {[1, 2, 3].map(i => (
            <Text key={i} style={[styles.star, i > stars && styles.starEmpty]}>
              ★
            </Text>
          ))}
        </View>

        <Text style={styles.moves}>{moves}번 만에 완성</Text>

        <View style={styles.buttons}>
          <TouchableOpacity style={styles.replayBtn} onPress={onReplay}>
            <Text style={styles.replayText}>↺ 다시</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.nextBtn} onPress={onNext}>
            <Text style={styles.nextText}>다음 레벨 →</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  card: {
    backgroundColor: '#1e1e3a',
    borderRadius: 24,
    padding: 36,
    alignItems: 'center',
    width: '80%',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  emoji: {
    fontSize: 52,
    marginBottom: 8,
  },
  title: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  level: {
    color: '#aaa',
    fontSize: 16,
    marginBottom: 20,
  },
  stars: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  star: {
    fontSize: 40,
    color: '#FFD700',
    marginHorizontal: 4,
  },
  starEmpty: {
    color: 'rgba(255,255,255,0.2)',
  },
  moves: {
    color: '#aaa',
    fontSize: 15,
    marginBottom: 28,
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
  },
  replayBtn: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 16,
  },
  replayText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  nextBtn: {
    backgroundColor: THEME.button,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 16,
  },
  nextText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
  },
});
