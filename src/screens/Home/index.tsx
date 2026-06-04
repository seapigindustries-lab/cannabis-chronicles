import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, spacing, borderRadius } from '../../constants/theme';
import { getAllStrains, getAllReviews, getAllJournalEntries } from '../../services/database';
import { useNavigation } from '@react-navigation/native';

export default function HomeScreen() {
  const navigation = useNavigation();
  const [stats, setStats] = useState({
    strains: 0,
    reviews: 0,
    journalEntries: 0,
  });
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    try {
      setLoading(true);
      const [strains, reviews, journal] = await Promise.all([
        getAllStrains(),
        getAllReviews(),
        getAllJournalEntries(),
      ]);
      setStats({
        strains: strains.length,
        reviews: reviews.length,
        journalEntries: journal.length,
      });
    } catch (e) {
      console.error('Failed to load stats:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [loadStats])
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Cannabis Chronicles</Text>
          <Text style={styles.subtitle}>Track your cannabis journey</Text>
        </View>

        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { backgroundColor: colors.primary }]}>
            <Text style={styles.statNumber}>{stats.strains}</Text>
            <Text style={styles.statLabel}>Strains</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.secondary }]}>
            <Text style={styles.statNumber}>{stats.reviews}</Text>
            <Text style={styles.statLabel}>Reviews</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.accent }]}>
            <Text style={styles.statNumber}>{stats.journalEntries}</Text>
            <Text style={styles.statLabel}>Journal</Text>
          </View>
        </View>

        <View style={styles.welcomeCard}>
          <Text style={styles.welcomeTitle}>Welcome!</Text>
          <Text style={styles.welcomeText}>
            Start by adding strains you've tried. Then write reviews and journal 
            entries to track your experiences.
          </Text>
        </View>

        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Quick Start</Text>
          
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Strains')}>
            <View style={[styles.actionIcon, { backgroundColor: colors.primary }]}>
              <Text style={styles.actionEmoji}>🌿</Text>
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>Add Your First Strain</Text>
              <Text style={styles.actionSubtitle}>Tap to add strain</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Reviews')}>
            <View style={[styles.actionIcon, { backgroundColor: colors.secondary }]}>
              <Text style={styles.actionEmoji}>⭐</Text>
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>Write a Review</Text>
              <Text style={styles.actionSubtitle}>Share your experience</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Journal')}>
            <View style={[styles.actionIcon, { backgroundColor: colors.accent }]}>
              <Text style={styles.actionEmoji}>📝</Text>
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>Journal Entry</Text>
              <Text style={styles.actionSubtitle}>Log your thoughts</Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.tips}>
          <Text style={styles.tipsTitle}>💡 Tips</Text>
          <Text style={styles.tipText}>• Long press on any item to delete it</Text>
          <Text style={styles.tipText}>• Add strains before writing reviews</Text>
          <Text style={styles.tipText}>• Colors indicate strain type (Sativa/Indica/Hybrid)</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: spacing.lg,
    paddingBottom: spacing.md,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  statCard: {
    flex: 1,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
  },
  statLabel: {
    fontSize: 12,
    color: colors.text,
    opacity: 0.9,
  },
  welcomeCard: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.lg,
  },
  welcomeTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  welcomeText: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  quickActions: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.md,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.sm,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  actionEmoji: {
    fontSize: 24,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '500',
  },
  actionSubtitle: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  tips: {
    backgroundColor: colors.surfaceLight,
    marginHorizontal: spacing.lg,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.xl,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  tipText: {
    color: colors.textSecondary,
    fontSize: 13,
    marginBottom: spacing.xs,
  },
});
