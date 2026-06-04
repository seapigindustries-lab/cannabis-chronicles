import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Modal,
  ScrollView,
  Alert,
  SafeAreaView,
} from 'react-native';
import uuid from 'react-native-uuid';
import { spacing, borderRadius } from '../../constants/theme';
import { JournalEntry, Strain } from '../../types';
import { getAllJournalEntries, saveJournalEntry, deleteJournalEntry, getAllStrains } from '../../services/database';
import { useTheme } from '../../contexts/themeContext';

const moods = [
  { value: 'happy', label: '😊 Happy' },
  { value: 'relaxed', label: '😌 Relaxed' },
  { value: 'creative', label: '🎨 Creative' },
  { value: 'sleepy', label: '😴 Sleepy' },
  { value: 'energetic', label: '⚡ Energetic' },
  { value: 'anxious', label: '😰 Anxious' },
  { value: 'neutral', label: '😐 Neutral' },
];

export default function JournalScreen() {
  const { colors } = useTheme();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [strains, setStrains] = useState<Strain[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  
  const [newEntry, setNewEntry] = useState({
    title: '',
    content: '',
    mood: 'neutral' as const,
    strainId: '',
  });

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [entriesData, strainsData] = await Promise.all([
        getAllJournalEntries(),
        getAllStrains(),
      ]);
      setEntries(entriesData);
      setStrains(strainsData);
    } catch (e) {
      console.error('Failed to load data:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSaveEntry = async () => {
    if (!newEntry.title.trim()) {
      Alert.alert('Error', 'Title is required');
      return;
    }

    const entry: JournalEntry = {
      id: editingEntry ? editingEntry.id : uuid.v4(),
      strainId: newEntry.strainId || undefined,
      title: newEntry.title.trim(),
      content: newEntry.content.trim(),
      mood: newEntry.mood,
      symptoms: [],
      date: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    try {
      await saveJournalEntry(entry);
      resetForm();
      loadData();
    } catch (e) {
      Alert.alert('Error', 'Failed to save entry');
    }
  };

  const resetForm = () => {
    setShowModal(false);
    setEditingEntry(null);
    setNewEntry({
      title: '',
      content: '',
      mood: 'neutral',
      strainId: '',
    });
  };

  const handleEditEntry = (item: JournalEntry) => {
    setNewEntry({
      title: item.title,
      content: item.content,
      mood: item.mood,
      strainId: item.strainId || '',
    });
    setEditingEntry(item);
    setShowModal(true);
  };

  const handleDeleteEntry = async (id: string) => {
    Alert.alert(
      'Delete Entry',
      'Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await deleteJournalEntry(id);
            loadData();
          } catch (e) {
            Alert.alert('Error', 'Failed to delete');
          }
        }},
      ]
    );
  };

  const getStrainName = (strainId?: string) => {
    if (!strainId) return null;
    const strain = strains.find(s => s.id === strainId);
    return strain ? `${strain.brand} ${strain.name}` : null;
  };

  const getMoodEmoji = (mood: string) => {
    const found = moods.find(m => m.value === mood);
    return found ? found.label : '😐 Neutral';
  };

  const renderEntry = ({ item }: { item: JournalEntry }) => (
    <TouchableOpacity 
      style={styles.entryCard}
      onPress={() => handleEditEntry(item)}
      onLongPress={() => handleDeleteEntry(item.id)}
    >
      <View style={styles.entryHeader}>
        <Text style={styles.entryTitle}>{item.title}</Text>
        <Text style={styles.entryMood}>{getMoodEmoji(item.mood)}</Text>
      </View>
      
      {getStrainName(item.strainId) && (
        <Text style={styles.entryStrain}>🌿 {getStrainName(item.strainId)}</Text>
      )}
      
      {item.content ? (
        <Text style={styles.entryContent} numberOfLines={3}>{item.content}</Text>
      ) : null}
        
      <Text style={styles.entryDate}>
        {new Date(item.date).toLocaleDateString('en-US', { 
          weekday: 'short', 
          month: 'short', 
          day: 'numeric' 
        })}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Journal</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => setShowModal(true)}>
          <Text style={styles.addButtonText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <Text style={styles.emptyText}>Loading...</Text>
      ) : entries.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No journal entries yet</Text>
          <Text style={styles.emptySubtext}>Tap "+ Add" to write your first entry</Text>
        </View>
      ) : (
        <FlatList
          data={entries}
          keyExtractor={(item) => item.id}
          renderItem={renderEntry}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}

      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>{editingEntry ? 'Edit Entry' : 'New Entry'}</Text>

              <Text style={styles.label}>Title *</Text>
              <TextInput
                style={styles.input}
                placeholder="What's on your mind?"
                placeholderTextColor={colors.textSecondary}
                value={newEntry.title}
                onChangeText={(text) => setNewEntry({ ...newEntry, title: text })}
              />

              <Text style={styles.label}>How are you feeling?</Text>
              <View style={styles.moodContainer}>
                {moods.map((mood) => (
                  <TouchableOpacity
                    key={mood.value}
                    style={[
                      styles.moodButton,
                      newEntry.mood === mood.value && styles.moodButtonSelected
                    ]}
                    onPress={() => setNewEntry({ ...newEntry, mood: mood.value as any })}
                  >
                    <Text style={[
                      styles.moodButtonText,
                      newEntry.mood === mood.value && styles.moodButtonTextSelected
                    ]}>
                      {mood.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {strains.length > 0 && (
                <>
                  <Text style={styles.label}>Related Strain (optional)</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.strainPicker}>
                    <TouchableOpacity
                      style={[
                        styles.strainOption,
                        !newEntry.strainId && styles.strainOptionSelected
                      ]}
                      onPress={() => setNewEntry({ ...newEntry, strainId: '' })}
                    >
                      <Text style={[styles.strainOptionText, !newEntry.strainId && styles.strainOptionTextSelected]}>
                        None
                      </Text>
                    </TouchableOpacity>
                    {strains.map((strain) => (
                      <TouchableOpacity
                        key={strain.id}
                        style={[
                          styles.strainOption,
                          newEntry.strainId === strain.id && styles.strainOptionSelected
                        ]}
                        onPress={() => setNewEntry({ ...newEntry, strainId: strain.id })}
                      >
                        <Text 
                          style={[
                            styles.strainOptionText,
                            newEntry.strainId === strain.id && styles.strainOptionTextSelected
                          ]}
                          numberOfLines={1}
                        >
                          {strain.brand} {strain.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </>
              )}

              <Text style={styles.label}>Notes</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Write your thoughts..."
                placeholderTextColor={colors.textSecondary}
                multiline
                numberOfLines={5}
                value={newEntry.content}
                onChangeText={(text) => setNewEntry({ ...newEntry, content: text })}
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity style={styles.cancelButton} onPress={resetForm}>
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveButton} onPress={handleSaveEntry}>
                  <Text style={styles.saveButtonText}>{editingEntry ? 'Update Entry' : 'Save Entry'}</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    paddingBottom: spacing.md,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
  },
  addButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  addButtonText: {
    color: colors.text,
    fontWeight: '600',
    fontSize: 16,
  },
  list: {
    padding: spacing.lg,
    paddingTop: 0,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: 18,
  },
  emptySubtext: {
    color: colors.textSecondary,
    fontSize: 14,
    marginTop: spacing.sm,
  },
  entryCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  entryTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
  },
  entryMood: {
    fontSize: 20,
  },
  entryStrain: {
    color: colors.primary,
    fontSize: 14,
    marginBottom: spacing.sm,
  },
  entryContent: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: spacing.sm,
  },
  entryDate: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    padding: spacing.lg,
    maxHeight: '90%',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  label: {
    color: colors.textSecondary,
    fontSize: 14,
    marginBottom: spacing.xs,
    marginTop: spacing.md,
  },
  input: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    color: colors.text,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  moodContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  moodButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  moodButtonSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  moodButtonText: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  moodButtonTextSelected: {
    color: colors.text,
  },
  strainPicker: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  strainOption: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.sm,
    maxWidth: 150,
  },
  strainOptionSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  strainOptionText: {
    color: colors.text,
    fontSize: 14,
  },
  strainOptionTextSelected: {
    color: colors.background,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
  },
  cancelButton: {
    flex: 1,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: colors.textSecondary,
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    backgroundColor: colors.primary,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  saveButtonText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
});
