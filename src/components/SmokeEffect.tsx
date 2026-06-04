import React, { useRef, useImperativeHandle, forwardRef, ReactNode } from 'react';
import { View, StyleSheet, Animated, TouchableOpacity, ViewStyle } from 'react-native';
import { useTheme } from '../store/themeContext';

interface SmokeEffectProps {
  children: ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
  disabled?: boolean;
  duration?: number;
}

export interface SmokeEffectRef {
  trigger: () => void;
}

export const SmokeEffect = forwardRef<SmokeEffectRef, SmokeEffectProps>(({
  children,
  onPress,
  style,
  disabled = false,
  duration = 300,
}, ref) => {
  const { colors, themeConfig } = useTheme();
  
  const smokeOpacity = useRef(new Animated.Value(0)).current;
  const smokeScale = useRef(new Animated.Value(0.5)).current;
  const smokeTranslateY = useRef(new Animated.Value(0)).current;
  
  const hasSmokeAnimation = themeConfig.hasSmokeAnimation;

  const trigger = () => {
    if (!hasSmokeAnimation) {
      onPress?.();
      return;
    }

    Animated.parallel([
      Animated.sequence([
        Animated.timing(smokeOpacity, {
          toValue: 0.8,
          duration: duration * 0.3,
          useNativeDriver: true,
        }),
        Animated.timing(smokeOpacity, {
          toValue: 0,
          duration: duration * 0.7,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.timing(smokeScale, {
          toValue: 1.5,
          duration,
          useNativeDriver: true,
        }),
        Animated.timing(smokeScale, {
          toValue: 0.5,
          duration: 0,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(smokeTranslateY, {
        toValue: -50,
        duration,
        useNativeDriver: true,
      }),
    ]).start(() => {
      smokeOpacity.setValue(0);
      smokeScale.setValue(0.5);
      smokeTranslateY.setValue(0);
      onPress?.();
    });
  };

  useImperativeHandle(ref, () => ({
    trigger,
  }));

  const handlePress = () => {
    if (!hasSmokeAnimation) {
      onPress?.();
      return;
    }
    trigger();
  };

  return (
    <View style={[styles.container, style]}>
      <TouchableOpacity
        onPress={handlePress}
        disabled={disabled}
        activeOpacity={0.8}
      >
        {children}
      </TouchableOpacity>
      
      {hasSmokeAnimation && (
        <Animated.View
          style={[
            styles.smoke,
            {
              backgroundColor: colors.textSecondary,
              opacity: smokeOpacity,
              transform: [
                { scale: smokeScale },
                { translateY: smokeTranslateY },
              ],
            },
          ]}
        />
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  smoke: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 999,
    top: '20%',
    left: '20%',
    width: '60%',
    height: '60%',
  },
});