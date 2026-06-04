import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { JointIcon, LooseLeafIcon, EdiblesIcon, DrinksIcon, TinctureIcon, EyedropperIcon } from '../../assets/icons';
import { useTheme } from '../../contexts/themeContext';

interface MethodIconProps {
  method: string;
  size?: number;
  showLabel?: boolean;
  color?: string;
}

const iconMap: Record<string, React.FC<any>> = {
  joint: JointIcon,
  loose_leaf: LooseLeafIcon,
  edible: EdiblesIcon,
  drink: DrinksIcon,
  tincture: TinctureIcon,
  vape: TinctureIcon,
  other: EyedropperIcon,
};

const labelMap: Record<string, string> = {
  joint: 'Joint',
  loose_leaf: 'Loose Leaf',
  edible: 'Edible',
  drink: 'Drink',
  tincture: 'Tincture',
  vape: 'Vape',
  other: 'Other',
};

export const MethodIcon: React.FC<MethodIconProps> = ({ method, size = 24, showLabel = false, color }) => {
  const { colors } = useTheme();
  const IconComponent = iconMap[method] || EyedropperIcon;
  const label = labelMap[method] || 'Other';
  const iconColor = color || colors.text;

  if (showLabel) {
    return (
      <View style={styles.labeled}>
        <IconComponent size={size} color={iconColor} />
        <Text style={[styles.label, color && { color: iconColor }]}>{label}</Text>
      </View>
    );
  }

  return <IconComponent size={size} color={iconColor} />;
};

const styles = StyleSheet.create({
  labeled: {
    alignItems: 'center',
    gap: 4,
  },
  label: {
    fontSize: 10,
  },
});
