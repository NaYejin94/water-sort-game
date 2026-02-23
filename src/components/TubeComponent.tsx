import React, { useEffect, useRef } from 'react';
import { View, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { TUBE_CAPACITY } from '../game/logic';
import { THEME } from '../constants/colors';

interface Props {
  tube: string[];
  isSelected: boolean;
  onPress: () => void;
}

export default function TubeComponent({ tube, isSelected, onPress }: Props) {
  const liftAnim = useRef(new Animated.Value(0)).current;
  const emptySlots = TUBE_CAPACITY - tube.length;

  useEffect(() => {
    Animated.spring(liftAnim, {
      toValue: isSelected ? -12 : 0,
      tension: 80,
      friction: 8,
      useNativeDriver: false, // 웹 호환
    }).start();
  }, [isSelected]);

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <Animated.View style={[styles.wrapper, { transform: [{ translateY: liftAnim }] }]}>
        <View style={[styles.tube, isSelected && styles.selected]}>
          {Array.from({ length: emptySlots }).map((_, i) => (
            <View key={`empty-${i}`} style={styles.slot} />
          ))}
          {[...tube].reverse().map((color, i) => (
            <WaterSlot
              key={`water-${tube.length - 1 - i}-${color}`}
              color={color}
              isTop={i === 0}
            />
          ))}
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
}

function WaterSlot({ color, isTop }: { color: string; isTop: boolean }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: false, // 웹 호환
    }).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.slot,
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
  tube: {
    width: 48,
    height: 170,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: THEME.tubeBorder,
    backgroundColor: THEME.tubeBackground,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    flexDirection: 'column',
  },
  selected: {
    borderColor: THEME.selectedBorder,
    borderWidth: 2.5,
  },
  slot: {
    flex: 1,
    width: '100%',
  },
  waterSlot: {
    opacity: 0.92,
  },
  topWater: {
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
});
