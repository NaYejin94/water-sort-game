import React, { useEffect, useRef } from 'react';
import { View, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { TUBE_CAPACITY } from '../game/logic';
import { THEME } from '../constants/colors';

interface Props {
  tube: string[];
  isSelected: boolean;
  onPress: () => void;
}

export default function TubeComponent({ tube, isSelected, onPress }: Props) {
  const liftAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const emptySlots = TUBE_CAPACITY - tube.length;

  useEffect(() => {
    Animated.spring(liftAnim, {
      toValue: isSelected ? -14 : 0,
      tension: 100,
      friction: 8,
      useNativeDriver: false,
    }).start();

    Animated.timing(glowAnim, {
      toValue: isSelected ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [isSelected]);

  const borderColor = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [THEME.tubeBorder, THEME.selectedBorder],
  });

  const shadowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.8],
  });

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
      <Animated.View
        style={[
          styles.wrapper,
          {
            transform: [{ translateY: liftAnim }],
            shadowOpacity,
            shadowColor: '#FFD700',
            shadowRadius: 12,
            shadowOffset: { width: 0, height: 0 },
            elevation: isSelected ? 10 : 2,
          },
        ]}
      >
        <Animated.View style={[styles.tube, { borderColor }]}>
          {/* 빈 슬롯 */}
          {Array.from({ length: emptySlots }).map((_, i) => (
            <View key={`empty-${i}`} style={styles.slot} />
          ))}

          {/* 물 슬롯 */}
          {[...tube].reverse().map((color, i) => (
            <WaterSlot
              key={`${tube.length - 1 - i}-${color}`}
              color={color}
              isTop={i === 0}
            />
          ))}

          {/* 유리 광택 효과 */}
          <LinearGradient
            colors={['rgba(255,255,255,0.18)', 'rgba(255,255,255,0.04)', 'transparent']}
            style={styles.shine}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            pointerEvents="none"
          />
        </Animated.View>
      </Animated.View>
    </TouchableOpacity>
  );
}

function WaterSlot({ color, isTop }: { color: string; isTop: boolean }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: false,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 120,
        friction: 8,
        useNativeDriver: false,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.slot,
        {
          backgroundColor: color,
          opacity: fadeAnim,
          transform: [{ scaleX: scaleAnim }],
        },
        isTop && styles.topWater,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    margin: 7,
  },
  tube: {
    width: 50,
    height: 176,
    borderRadius: 25,
    borderWidth: 1.5,
    backgroundColor: THEME.tubeBackground,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    flexDirection: 'column',
  },
  slot: {
    flex: 1,
    width: '100%',
  },
  topWater: {
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
  },
  shine: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '38%',
    height: '100%',
    borderRadius: 25,
  },
});
