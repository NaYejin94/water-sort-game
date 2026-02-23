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

const TUBE_WIDTH = 54;
const TUBE_HEIGHT = 180;
const SLOT_HEIGHT = TUBE_HEIGHT / TUBE_CAPACITY;

export default function TubeComponent({ tube, isSelected, onPress }: Props) {
  const liftAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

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

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
      <Animated.View style={[styles.wrapper, { transform: [{ translateY: liftAnim }] }]}>

        {/* 어항 목 부분 */}
        <Animated.View style={[styles.neck, { borderColor }]} />

        {/* 어항 몸통 */}
        <Animated.View style={[styles.tank, { borderColor }]}>

          {/* 물 채우기 (아래부터) */}
          {tube.length > 0 && (
            <View style={[styles.waterContainer, { height: SLOT_HEIGHT * tube.length }]}>
              {[...tube].map((color, i) => (
                <WaterSlot
                  key={`${i}-${color}`}
                  color={color}
                  isTop={i === tube.length - 1}
                />
              ))}
            </View>
          )}

          {/* 칸 구분선 */}
          {[1, 2, 3].map(i => (
            <View
              key={`line-${i}`}
              style={[styles.divider, { bottom: SLOT_HEIGHT * i }]}
            />
          ))}

          {/* 유리 광택 */}
          <LinearGradient
            colors={['rgba(255,255,255,0.15)', 'rgba(255,255,255,0.03)', 'transparent']}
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

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 250,
      useNativeDriver: false,
    }).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.waterSlot,
        { backgroundColor: color, opacity: fadeAnim },
        isTop && styles.topWater,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    margin: 6,
  },
  neck: {
    width: TUBE_WIDTH * 0.45,
    height: 18,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    borderWidth: 1.5,
    borderBottomWidth: 0,
    backgroundColor: THEME.tubeBackground,
  },
  tank: {
    width: TUBE_WIDTH,
    height: TUBE_HEIGHT,
    borderRadius: 12,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    borderWidth: 1.5,
    backgroundColor: THEME.tubeBackground,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  waterContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'column',
    justifyContent: 'flex-end',
  },
  waterSlot: {
    height: SLOT_HEIGHT,
    width: '100%',
  },
  topWater: {
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  divider: {
    position: 'absolute',
    left: 4,
    right: 4,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  shine: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '35%',
    height: '100%',
  },
});
