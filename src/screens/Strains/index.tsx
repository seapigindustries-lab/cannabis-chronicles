import React, { useState, useEffect, useCallback, useMemo } from 'react';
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
import { spacing, strainColors, strainTypes, borderRadius } from '../../constants/theme';
import { Strain } from '../../types';
import { getAllStrains, saveStrain, deleteStrain } from '../../services/database';
import { StrainCard } from '../../components/strain/StrainCard';
import { useTheme } from '../../contexts/themeContext';

export default function StrainsScreen() {
  const { colors } = useTheme();
  const [strains, setStrains] = useState<Strain[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingStrain, setEditingStrain] = useState<Strain | null>(null);

  const styles = useMemo(() => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.lg, paddingBottom: spacing.md },
    title: { fontSize: 28, fontWeight: 'bold', color: colors.text },
    addButton: { backgroundColor: colors.primary, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: borderRadius.md },
    addButtonText: { color: colors.text, fontWeight: '600', fontSize: 16 },
    list: { padding: spacing.lg, paddingTop: 0 },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    emptyText: { color: colors.textSecondary, fontSize: 18 },
    emptySubtext: { color: colors.textSecondary, fontSize: 14, marginTop: spacing.sm },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: colors.surface, borderTopLeftRadius: borderRadius.xl, borderTopRightRadius: borderRadius.xl, padding: spacing.lg, maxHeight: '90%' },
    modalTitle: { fontSize: 24, fontWeight: 'bold', color: colors.text, marginBottom: spacing.lg, textAlign: 'center' },
    label: { color: colors.textSecondary, fontSize: 14, marginBottom: spacing.xs, marginTop: spacing.md },
    input: { backgroundColor: colors.background, borderRadius: borderRadius.md, padding: spacing.md, color: colors.text, fontSize: 16, borderWidth: 1, borderColor: colors.border },
    textArea: { height: 80, textAlignVertical: 'top' },
    row: { flexDirection: 'row', gap: spacing.md },
    halfInput: { flex: 1 },
    typeContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.xs },
    typeButton: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.border },
    typeButtonText: { color: colors.text, fontSize: 14 },
    modalButtons: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.xl, marginBottom: spacing.lg },
    cancelButton: { flex: 1, padding: spacing.md, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.border, alignItems: 'center' },
    cancelButtonText: { color: colors.textSecondary, fontSize: 16, fontWeight: '600' },
    saveButton: { flex: 1, backgroundColor: colors.primary, padding: spacing.md, borderRadius: borderRadius.md, alignItems: 'center' },
    saveButtonText: { color: colors.text, fontSize: 16, fontWeight: '600' },
  }), [colors]);

  const [newStrain, setNewStrain] = useState({
    brand: '',
    name: '',
    type: 'hybrid' as const,
    thcLevel: 0,
    cbdLevel: 0,
    terpenes: '',
    description: '',
    source: '',
  });

  const loadStrains = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getAllStrains();
      setStrains(data);
    } catch (e) {
      console.error('Failed to load strains:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStrains();
  }, [loadStrains]);

  const handleAddStrain = async () => {
    if (!newStrain.brand.trim() || !newStrain.name.trim()) {
      Alert.alert('Error', 'Brand and Name are required');
      return;
    }

    const thc = Number(newStrain.thcLevel) || 0;
    const cbd = Number(newStrain.cbdLevel) || 0;
    if (thc < 0 || thc > 100) {
      Alert.alert('Error', 'THC level must be between 0 and 100');
      return;
    }
    if (cbd < 0 || cbd > 100) {
      Alert.alert('Error', 'CBD level must be between 0 and 100');
      return;
    }

    const strain: Strain = {
      id: editingStrain ? editingStrain.id : uuid.v4(),
      brand: newStrain.brand.trim(),
      name: newStrain.name.trim(),
      type: newStrain.type,
      thcLevel: thc,
      cbdLevel: cbd,
      terpenes: newStrain.terpenes.split(',').map(t => t.trim()).filter(Boolean),
      description: newStrain.description.trim(),
      source: newStrain.source.trim(),
      createdAt: new Date().toISOString(),
    };

    try {
      await saveStrain(strain);
      resetForm();
      loadStrains();
    } catch (e) {
      Alert.alert('Error', 'Failed to save strain');
    }
  };

  const resetForm = () => {
    setShowModal(false);
    setEditingStrain(null);
    setNewStrain({
      brand: '',
      name: '',
      type: 'hybrid',
      thcLevel: 0,
      cbdLevel: 0,
      terpenes: '',
      description: '',
      source: '',
    });
  };

  const handleEditStrain = (strain: Strain) => {
    setNewStrain({
      brand: strain.brand,
      name: strain.name,
      type: strain.type,
      thcLevel: strain.thcLevel,
      cbdLevel: strain.cbdLevel,
      terpenes: strain.terpenes.join(', '),
      description: strain.description,
      source: strain.source,
    });
    setEditingStrain(strain);
    setShowModal(true);
  };

  const handleDeleteStrain = async (id: string) => {
    Alert.alert(
      'Delete Strain',
      'Are you sure you want to delete this strain?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await deleteStrain(id);
            loadStrains();
          } catch (e) {
            Alert.alert('Error', 'Failed to delete');
          }
        }},
      ]
    );
  };

  const renderStrain = ({ item }: { item: Strain }) => (
    <TouchableOpacity onPress={() => handleEditStrain(item)} onLongPress={() => handleDeleteStrain(item.id)}>
      <StrainCard strain={item} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Strains</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => setShowModal(true)}>
          <Text style={styles.addButtonText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <Text style={styles.emptyText}>Loading...</Text>
      ) : strains.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No strains yet</Text>
          <Text style={styles.emptySubtext}>Tap "+ Add" to add your first strain</Text>
        </View>
      ) : (
        <FlatList
          data={strains}
          keyExtractor={(item) => item.id}
          renderItem={renderStrain}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}

      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>{editingStrain ? 'Edit Strain' : 'Add New Strain'}</Text>

              <Text style={styles.label}>Brand *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Cookies, Raw Garden"
                placeholderTextColor={colors.textSecondary}
                value={newStrain.brand}
                onChangeText={(text) => setNewStrain({ ...newStrain, brand: text })}
              />

              <Text style={styles.label}>Name *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Wedding Cake, Gelato"
                placeholderTextColor={colors.textSecondary}
                value={newStrain.name}
                onChangeText={(text) => setNewStrain({ ...newStrain, name: text })}
              />

              <Text style={styles.label}>Type</Text>
              <View style={styles.typeContainer}>
                {strainTypes.map((type) => (
                  <TouchableOpacity
                    key={type.value}
                    style={[
                      styles.typeButton,
                      newStrain.type === type.value && { backgroundColor: type.color },
                    ]}
                    onPress={() => setNewStrain({ ...newStrain, type: type.value as any })}
                  >
                    <Text
                      style={[
                        styles.typeButtonText,
                        newStrain.type === type.value && { color: colors.background },
                      ]}
                    >
                      {type.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.row}>
                <View style={styles.halfInput}>
                  <Text style={styles.label}>THC %</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="0"
                    placeholderTextColor={colors.textSecondary}
                    keyboardType="numeric"
                    value={newStrain.thcLevel.toString()}
                    onChangeText={(text) => setNewStrain({ ...newStrain, thcLevel: parseFloat(text) || 0 })}
                  />
                </View>
                <View style={styles.halfInput}>
                  <Text style={styles.label}>CBD %</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="0"
                    placeholderTextColor={colors.textSecondary}
                    keyboardType="numeric"
                    value={newStrain.cbdLevel.toString()}
                    onChangeText={(text) => setNewStrain({ ...newStrain, cbdLevel: parseFloat(text) || 0 })}
                  />
                </View>
              </View>

              <Text style={styles.label}>Terpenes</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Limonene, Myrcene, Caryophyllene"
                placeholderTextColor={colors.textSecondary}
                value={newStrain.terpenes}
                onChangeText={(text) => setNewStrain({ ...newStrain, terpenes: text })}
              />

              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Notes about this strain..."
                placeholderTextColor={colors.textSecondary}
                multiline
                numberOfLines={3}
                value={newStrain.description}
                onChangeText={(text) => setNewStrain({ ...newStrain, description: text })}
              />

              <Text style={styles.label}>Source</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Dispensary name, friend"
                placeholderTextColor={colors.textSecondary}
                value={newStrain.source}
                onChangeText={(text) => setNewStrain({ ...newStrain, source: text })}
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={resetForm}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveButton} onPress={handleAddStrain}>
                  <Text style={styles.saveButtonText}>{editingStrain ? 'Update Strain' : 'Save Strain'}</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );

}
