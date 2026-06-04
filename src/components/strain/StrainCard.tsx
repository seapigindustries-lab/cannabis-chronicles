import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { strainColors, spacing, borderRadius } from '../../constants/theme';
import { Strain } from '../../types';
import { useTheme } from '../../contexts/themeContext';

interface StrainCardProps {
  strain: Strain;
  onPress?: () => void;
}

export const StrainCard: React.FC<StrainCardProps> = ({ strain, onPress }) => {
  const { colors } = useTheme();
  const accentColor = strainColors[strain.type] || colors.primary;

  const styles = useMemo(() => StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderRadius: borderRadius.lg,
      padding: spacing.md,
      marginBottom: spacing.md,
      borderLeftWidth: 4,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.sm,
    },
    typeBadge: {
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      borderRadius: borderRadius.sm,
    },
    typeText: {
      color: colors.background,
      fontSize: 10,
      fontWeight: 'bold',
    },
    source: {
      color: colors.textSecondary,
      fontSize: 12,
    },
    name: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '500',
    },
    strainName: {
      color: colors.text,
      fontSize: 20,
      fontWeight: 'bold',
      marginBottom: spacing.sm,
    },
    contentRow: {
      flexDirection: 'row',
      gap: spacing.lg,
      marginBottom: spacing.sm,
    },
    level: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
    },
    levelLabel: {
      color: colors.textSecondary,
      fontSize: 12,
    },
    levelValue: {
      fontSize: 16,
      fontWeight: 'bold',
    },
    terpenes: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.xs,
      marginBottom: spacing.sm,
    },
    terpeneTag: {
      borderWidth: 1,
      borderRadius: borderRadius.sm,
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
    },
    terpeneText: {
      fontSize: 11,
      fontWeight: '500',
    },
    description: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 18,
    },
  }), [colors]);

  return (
    <TouchableOpacity 
      style={[styles.card, { borderLeftColor: accentColor }]} 
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={[styles.typeBadge, { backgroundColor: accentColor }]}>
          <Text style={styles.typeText}>{strain.type.toUpperCase()}</Text>
        </View>
        {strain.source && (
          <Text style={styles.source}>{strain.source}</Text>
        )}
      </View>

      <Text style={styles.name}>{strain.brand}</Text>
      <Text style={styles.strainName}>{strain.name}</Text>

      <View style={styles.contentRow}>
        <View style={styles.level}>
          <Text style={styles.levelLabel}>THC</Text>
          <Text style={[styles.levelValue, { color: accentColor }]}>{strain.thcLevel}%</Text>
        </View>
        <View style={styles.level}>
          <Text style={styles.levelLabel}>CBD</Text>
          <Text style={[styles.levelValue, { color: accentColor }]}>{strain.cbdLevel}%</Text>
        </View>
      </View>

      {strain.terpenes && strain.terpenes.length > 0 && (
        <View style={styles.terpenes}>
          {strain.terpenes.slice(0, 4).map((terp, index) => (
            <View key={index} style={[styles.terpeneTag, { borderColor: accentColor }]}>
              <Text style={[styles.terpeneText, { color: accentColor }]}>{terp}</Text>
            </View>
          ))}
        </View>
      )}

      {strain.description && (
        <Text style={styles.description} numberOfLines={2}>{strain.description}</Text>
      )}
    </TouchableOpacity>
  );
};
