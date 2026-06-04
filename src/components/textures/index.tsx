import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, ViewStyle } from 'react-native';
import { useTheme } from '../../store/themeContext';

interface TextureProps {
  style?: ViewStyle;
  opacity?: number;
}

export const SandstoneTexture: React.FC<TextureProps> = ({ style, opacity = 0.15 }) => {
  const { colors } = useTheme();
  
  return (
    <View style={[styles.container, { backgroundColor: colors.sandstone }, style]}>
      {[...Array(20)].map((_, i) => (
        <View
          key={i}
          style={[
            styles.speck,
            {
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              backgroundColor: colors.primary,
              opacity: opacity * (0.5 + Math.random() * 0.5),
              width: 1 + Math.random() * 2,
              height: 1 + Math.random() * 2,
              borderRadius: Math.random(),
            },
          ]}
        />
      ))}
    </View>
  );
};

export const MarbleTexture: React.FC<TextureProps> = ({ style, opacity = 0.12 }) => {
  const { colors } = useTheme();
  
  return (
    <View style={[styles.container, { backgroundColor: colors.marble || colors.surface }, style]}>
      <View style={[styles.vein, styles.vein1, { opacity }]} />
      <View style={[styles.vein, styles.vein2, { opacity: opacity * 0.7 }]} />
      <View style={[styles.vein, styles.vein3, { opacity: opacity * 0.5 }]} />
    </View>
  );
};

interface GlossyShineProps extends TextureProps {
  duration?: number;
}

export const GlossyShine: React.FC<GlossyShineProps> = ({ style, opacity = 0.4, duration = 2000 }) => {
  const { colors } = useTheme();
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [animatedValue, duration]);

  const translateX = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [-150, 150],
  });

  return (
    <View style={[styles.glossyContainer, style]}>
      <Animated.View
        style={[
          styles.glossyShine,
          {
            backgroundColor: colors.glossy || colors.primary,
            opacity,
            transform: [{ translateX }],
          },
        ]}
      />
    </View>
  );
};

export const PaperTexture: React.FC<TextureProps> = ({ style, opacity = 0.08 }) => {
  const { colors } = useTheme();
  
  return (
    <View style={[styles.container, { backgroundColor: colors.paper || colors.surface }, style]}>
      {[...Array(15)].map((_, i) => (
        <View
          key={i}
          style={[
            styles.grain,
            {
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              backgroundColor: colors.textSecondary,
              opacity: opacity * (0.3 + Math.random() * 0.7),
              width: 1 + Math.random() * 3,
              height: 1,
            },
          ]}
        />
      ))}
    </View>
  );
};

export const BurlapTexture: React.FC<TextureProps> = ({ style, opacity = 0.15 }) => {
  const { colors } = useTheme();
  
  return (
    <View style={[styles.container, { backgroundColor: colors.burlap || colors.surface }, style]}>
      {[...Array(8)].map((_, row) => (
        <View key={`row-${row}`} style={[styles.burlapRow, { top: row * 12.5 }]}>
          {[...Array(8)].map((_, col) => (
            <View
              key={`cell-${row}-${col}`}
              style={[
                styles.burlapCell,
                {
                  backgroundColor: (row + col) % 2 === 0 ? colors.primary : colors.surfaceAlt,
                  opacity: 0.3 + Math.random() * 0.4,
                },
              ]}
            />
          ))}
        </View>
      ))}
    </View>
  );
};

export const PearCornerDetail: React.FC<TextureProps> = ({ style }) => {
  const { colors } = useTheme();
  
  return (
    <View style={[styles.cornerContainer, style]}>
      <View style={[styles.cornerTL, { borderTopColor: colors.primary, borderLeftColor: colors.primary }]} />
      <View style={[styles.cornerTR, { borderTopColor: colors.primary, borderRightColor: colors.primary }]} />
      <View style={[styles.cornerBL, { borderBottomColor: colors.primary, borderLeftColor: colors.primary }]} />
      <View style={[styles.cornerBR, { borderBottomColor: colors.primary, borderRightColor: colors.primary }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  speck: {
    position: 'absolute',
  },
  vein: {
    position: 'absolute',
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  vein1: {
    width: '60%',
    height: 2,
    top: '30%',
    left: '10%',
    transform: [{ rotate: '-15deg' }],
    borderRadius: 1,
  },
  vein2: {
    width: '40%',
    height: 1.5,
    top: '50%',
    left: '30%',
    transform: [{ rotate: '20deg' }],
    borderRadius: 1,
  },
  vein3: {
    width: '50%',
    height: 1,
    top: '70%',
    left: '20%',
    transform: [{ rotate: '-5deg' }],
    borderRadius: 1,
  },
  glossyContainer: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  glossyShine: {
    width: 50,
    height: '100%',
    transform: [{ rotate: '25deg' }],
  },
  grain: {
    position: 'absolute',
  },
  burlapRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: '12.5%',
    flexDirection: 'row',
  },
  burlapCell: {
    flex: 1,
    margin: 1,
  },
  cornerContainer: {
    width: 40,
    height: 40,
  },
  cornerTL: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 15,
    height: 15,
    borderTopWidth: 2,
    borderLeftWidth: 2,
  },
  cornerTR: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 15,
    height: 15,
    borderTopWidth: 2,
    borderRightWidth: 2,
  },
  cornerBL: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 15,
    height: 15,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
  },
  cornerBR: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 15,
    height: 15,
    borderBottomWidth: 2,
    borderRightWidth: 2,
  },
});