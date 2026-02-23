import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import ConfettiCannon from 'react-native-confetti-cannon';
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
  const confettiRef = useRef<any>(null);
  const stars = getStars(moves, Math.min(3 + Math.floor(level / 5), 9));

  useEffect(() => {
    if (visible) {
      scaleAnim.setValue(0);
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 65,
        friction: 7,
        useNativeDriver: true,
      }).start();

      setTimeout(() => {
        confettiRef.current?.start();
      }, 200);
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <ConfettiCannon
        ref={confettiRef}
        count={120}
        origin={{ x: 200, y: 0 }}
        autoStart={false}
        fadeOut
        colors={['#FF4757', '#2ED573', '#1E90FF', '#FFA502', '#A855F7', '#FFD700']}
      />

      <Animated.View style={[styles.card, { transform: [{ scale: scaleAnim }] }]}>
        <LinearGradient
          colors={['#1a1a3e', '#2d2b55']}
          style={styles.cardGradient}
        >
          <Text style={styles.emoji}>🎉</Text>
          <Text style={styles.title}>클리어!</Text>
          <Text style={styles.levelText}>Level {level}</Text>

          {/* 별점 */}
          <View style={styles.stars}>
            {[1, 2, 3].map(i => (
              <Animated.Text key={i} style={[styles.star, i > stars && styles.starEmpty]}>
                ★
              </Animated.Text>
            ))}
          </View>

          <Text style={styles.moves}>{moves}번 만에 완성</Text>

          <View style={styles.buttons}>
            <TouchableOpacity style={styles.replayBtn} onPress={onReplay}>
              <Text style={styles.replayText}>↺ 다시</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={onNext}>
              <LinearGradient
                colors={['#6C63FF', '#9B59B6']}
                style={styles.nextBtn}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.nextText}>다음 레벨 →</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </LinearGradient>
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
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  card: {
    width: '82%',
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(108,99,255,0.3)',
  },
  cardGradient: {
    padding: 36,
    alignItems: 'center',
  },
  emoji: {
    fontSize: 56,
    marginBottom: 8,
  },
  title: {
    color: '#fff',
    fontSize: 34,
    fontWeight: 'bold',
    marginBottom: 4,
    letterSpacing: 1,
  },
  levelText: {
    color: THEME.subText,
    fontSize: 15,
    marginBottom: 20,
  },
  stars: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 6,
  },
  star: {
    fontSize: 42,
    color: '#FFD700',
  },
  starEmpty: {
    color: 'rgba(255,255,255,0.15)',
  },
  moves: {
    color: THEME.subText,
    fontSize: 14,
    marginBottom: 28,
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
  },
  replayBtn: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingVertical: 13,
    paddingHorizontal: 24,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  replayText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  nextBtn: {
    paddingVertical: 13,
    paddingHorizontal: 28,
    borderRadius: 18,
  },
  nextText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
  },
});
