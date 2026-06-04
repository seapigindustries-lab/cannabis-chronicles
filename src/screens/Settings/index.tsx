import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  SafeAreaView,
  Switch,
} from 'react-native';
import { useTheme } from '../../contexts/themeContext';
import { ThemeName, themes, spacing, borderRadius } from '../../constants/theme';
import { clearAllData } from '../../services/database';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@weedtracker_user';

const themeOptions: { name: ThemeName; label: string; colors: string[] }[] = [
  { name: 'minimal', label: 'Minimal', colors: ['#FAF7F2', '#C4A77D', '#2D2520'] },
  { name: 'pear', label: 'Pear', colors: ['#E8EFE9', '#7FA86C', '#1A2B1C'] },
  { name: 'cheech', label: 'Cheech', colors: ['#FFF5E0', '#FF9F1C', '#2D2000'] },
  { name: 'chong', label: 'Chong', colors: ['#D4A574', '#8B5A2B', '#2D1B0A'] },
];

export default function SettingsScreen() {
  const { colors, theme, variant, setTheme, toggleVariant, setVariant } = useTheme();
  const [name, setName] = useState('');
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const savedName = await AsyncStorage.getItem(STORAGE_KEY);
      if (savedName) {
        setName(savedName);
      }
    } catch (e) {
      console.log('Failed to load user:', e);
    }
  };

  const saveUser = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return;
    }
    try {
      await AsyncStorage.setItem(STORAGE_KEY, name.trim());
      setEditing(false);
      Alert.alert('Saved', 'Profile updated successfully');
    } catch (e) {
      Alert.alert('Error', 'Failed to save');
    }
  };

  const handleThemeSelect = (themeName: ThemeName) => {
    setTheme(themeName);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: colors.text }]}>Settings</Text>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Profile</Text>
          <View style={[styles.profileCard, { backgroundColor: colors.surface }]}>
            <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
              <Text style={styles.avatarText}>
                {name ? name.charAt(0).toUpperCase() : '?'}
              </Text>
            </View>
            <View style={styles.profileInfo}>
              {editing ? (
                <TextInput
                  style={[styles.nameInput, { color: colors.text, borderBottomColor: colors.primary }]}
                  placeholder="Enter your name"
                  placeholderTextColor={colors.textSecondary}
                  value={name}
                  onChangeText={setName}
                  autoFocus
                />
              ) : (
                <Text style={[styles.nameText, { color: colors.text }]}>
                  {name || 'Tap to add your name'}
                </Text>
              )}
              <Text style={[styles.nameSubtitle, { color: colors.textSecondary }]}>
                {name ? 'Cannabis Chronicles User' : 'Set up your profile'}
              </Text>
            </View>
          </View>
          
          <TouchableOpacity 
            style={[styles.editButton, { backgroundColor: colors.primary }]}
            onPress={() => editing ? saveUser() : setEditing(true)}
          >
            <Text style={[styles.editButtonText, { color: colors.text }]}>
              {editing ? 'Save' : 'Edit Profile'}
            </Text>
          </TouchableOpacity>

          {editing && (
            <TouchableOpacity 
              style={[styles.cancelButton, { borderColor: colors.border }]}
              onPress={() => {
                setEditing(false);
                loadUser();
              }}
            >
              <Text style={[styles.cancelButtonText, { color: colors.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Appearance</Text>
          
          <View style={[styles.variantRow, { backgroundColor: colors.surface }]}>
            <Text style={[styles.variantLabel, { color: colors.text }]}>Theme</Text>
            <View style={styles.themeOptions}>
              {themeOptions.map((t) => (
                <TouchableOpacity
                  key={t.name}
                  style={[
                    styles.themeOption,
                    theme === t.name && [styles.themeOptionSelected, { borderColor: colors.primary }],
                  ]}
                  onPress={() => handleThemeSelect(t.name)}
                >
                  <View style={styles.colorSwatchRow}>
                    {t.colors.map((c, i) => (
                      <View
                        key={i}
                        style={[styles.colorSwatch, { backgroundColor: c }]}
                      />
                    ))}
                  </View>
                  <Text style={[
                    styles.themeOptionLabel,
                    { color: theme === t.name ? colors.text : colors.textSecondary },
                  ]}>
                    {t.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={[styles.variantRow, { backgroundColor: colors.surface }]}>
            <Text style={[styles.variantLabel, { color: colors.text }]}>
              {variant === 'light' ? 'Light Mode' : 'Dark Mode'}
            </Text>
            <Switch
              value={variant === 'dark'}
              onValueChange={(value) => setVariant(value ? 'dark' : 'light')}
              trackColor={{ false: colors.border, true: colors.primaryDark }}
              thumbColor={variant === 'dark' ? colors.primary : colors.surfaceLight}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>About</Text>
          <View style={[styles.infoCard, { backgroundColor: colors.surface }]}>
            <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>App Version</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>1.0.0</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Platform</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>React Native</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Data</Text>
          <TouchableOpacity 
            style={[styles.dangerButton, { backgroundColor: colors.error }]}
            onPress={() => {
              Alert.alert(
                'Clear All Data',
                'This will delete all your strains, reviews, and journal entries. This cannot be undone.',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { 
                    text: 'Clear Data', 
                    style: 'destructive',
                    onPress: async () => {
                      try {
                        await clearAllData();
                        Alert.alert('Done', 'All data has been cleared');
                      } catch (e) {
                        Alert.alert('Error', 'Failed to clear data');
                      }
                    }
                  },
                ]
              );
            }}
          >
            <Text style={[styles.dangerButtonText, { color: colors.text }]}>Clear All Data</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.footer, { color: colors.textSecondary }]}>
          Cannabis Chronicles - Track your cannabis journey
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: spacing.lg,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: spacing.md,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  profileInfo: {
    flex: 1,
  },
  nameText: {
    fontSize: 18,
    fontWeight: '600',
  },
  nameSubtitle: {
    fontSize: 14,
    marginTop: 2,
  },
  nameInput: {
    fontSize: 18,
    fontWeight: '600',
    borderBottomWidth: 1,
    paddingBottom: 4,
  },
  editButton: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  editButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    marginTop: spacing.sm,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
  },
  variantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
  },
  variantLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  themeOptions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  themeOption: {
    padding: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
  },
  themeOptionSelected: {
    borderWidth: 2,
  },
  colorSwatchRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  colorSwatch: {
    width: 12,
    height: 12,
    borderRadius: 2,
    marginRight: 2,
  },
  themeOptionLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  infoCard: {
    padding: spacing.md,
    borderRadius: borderRadius.lg,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
  },
  infoLabel: {
    fontSize: 14,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  dangerButton: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    opacity: 0.7,
  },
  dangerButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
});