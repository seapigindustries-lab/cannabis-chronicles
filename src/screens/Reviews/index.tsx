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
import { spacing, borderRadius, effects, flavors, strainColors as getStrainColor } from '../../constants/theme';
import { Review, Strain } from '../../types';
import { getAllReviews, saveReview, deleteReview, getAllStrains } from '../../services/database';
import { useTheme } from '../../contexts/themeContext';

export default function ReviewsScreen() {
  const { colors } = useTheme();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [strains, setStrains] = useState<Strain[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  
  const [newReview, setNewReview] = useState({
    strainId: '',
    rating: 5,
    effects: [] as string[],
    flavors: [] as string[],
    comment: '',
  });

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [reviewsData, strainsData] = await Promise.all([
        getAllReviews(),
        getAllStrains(),
      ]);
      setReviews(reviewsData);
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

  const handleSaveReview = async () => {
    if (!newReview.strainId) {
      Alert.alert('Error', 'Please select a strain');
      return;
    }

    const review: Review = {
      id: editingReview ? editingReview.id : uuid.v4(),
      strainId: newReview.strainId,
      rating: newReview.rating,
      effects: newReview.effects,
      flavors: newReview.flavors,
      comment: newReview.comment.trim(),
      dateConsumed: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    try {
      await saveReview(review);
      resetForm();
      loadData();
    } catch (e) {
      Alert.alert('Error', 'Failed to save review');
    }
  };

  const resetForm = () => {
    setShowModal(false);
    setEditingReview(null);
    setNewReview({
      strainId: '',
      rating: 5,
      effects: [],
      flavors: [],
      comment: '',
    });
  };

  const handleEditReview = (item: Review) => {
    setNewReview({
      strainId: item.strainId,
      rating: item.rating,
      effects: [...item.effects],
      flavors: [...item.flavors],
      comment: item.comment,
    });
    setEditingReview(item);
    setShowModal(true);
  };

  const handleDeleteReview = async (id: string) => {
    Alert.alert(
      'Delete Review',
      'Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await deleteReview(id);
            loadData();
          } catch (e) {
            Alert.alert('Error', 'Failed to delete');
          }
        }},
      ]
    );
  };

  const toggleEffect = (effect: string) => {
    setNewReview(prev => ({
      ...prev,
      effects: prev.effects.includes(effect)
        ? prev.effects.filter(e => e !== effect)
        : [...prev.effects, effect]
    }));
  };

  const toggleFlavor = (flavor: string) => {
    setNewReview(prev => ({
      ...prev,
      flavors: prev.flavors.includes(flavor)
        ? prev.flavors.filter(f => f !== flavor)
        : [...prev.flavors, flavor]
    }));
  };

  const getStrainName = (strainId: string) => {
    const strain = strains.find(s => s.id === strainId);
    return strain ? `${strain.brand} ${strain.name}` : 'Unknown Strain';
  };

  const renderReview = ({ item }: { item: Review }) => {
    const strain = strains.find(s => s.id === item.strainId);
    const accentColor = strain ? getStrainColor[strain.type] : colors.primary;

    return (
      <TouchableOpacity 
        style={[styles.reviewCard, { borderLeftColor: accentColor }]}
        onPress={() => handleEditReview(item)}
        onLongPress={() => handleDeleteReview(item.id)}
      >
        <View style={styles.reviewHeader}>
          <Text style={styles.reviewStrain}>{getStrainName(item.strainId)}</Text>
          <View style={styles.ratingContainer}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Text key={star} style={{ fontSize: 16 }}>{star <= item.rating ? '★' : '☆'}</Text>
            ))}
          </View>
        </View>
        
        {item.effects.length > 0 && (
          <View style={styles.tagsContainer}>
            {item.effects.map((effect, i) => (
              <View key={i} style={[styles.tag, { borderColor: accentColor }]}>
                <Text style={[styles.tagText, { color: accentColor }]}>{effect}</Text>
              </View>
            ))}
          </View>
        )}

        {item.flavors.length > 0 && (
          <View style={styles.tagsContainer}>
            {item.flavors.map((flavor, i) => (
              <View key={i} style={[styles.tag, { backgroundColor: colors.surfaceLight }]}>
                <Text style={styles.tagText}>{flavor}</Text>
              </View>
            ))}
          </View>
        )}

        {item.comment ? (
          <Text style={styles.comment}>{item.comment}</Text>
        ) : null}
        
        <Text style={styles.date}>
          {new Date(item.dateConsumed).toLocaleDateString()}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Reviews</Text>
        <TouchableOpacity 
          style={styles.addButton} 
          onPress={() => setShowModal(true)}
          disabled={strains.length === 0}
        >
          <Text style={[styles.addButtonText, strains.length === 0 && styles.disabledText]}>
            + Add
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <Text style={styles.emptyText}>Loading...</Text>
      ) : reviews.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No reviews yet</Text>
          <Text style={styles.emptySubtext}>
            {strains.length === 0 ? 'Add a strain first' : 'Tap "+ Add" to write a review'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={reviews}
          keyExtractor={(item) => item.id}
          renderItem={renderReview}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}

      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>{editingReview ? 'Edit Review' : 'Write Review'}</Text>

              <Text style={styles.label}>Select Strain *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.strainPicker}>
                {strains.map((strain) => (
                  <TouchableOpacity
                    key={strain.id}
                    style={[
                      styles.strainOption,
                      newReview.strainId === strain.id && { 
                        backgroundColor: getStrainColor[strain.type] 
                      }
                    ]}
                    onPress={() => setNewReview({ ...newReview, strainId: strain.id })}
                  >
                    <Text 
                      style={[
                        styles.strainOptionText,
                        newReview.strainId === strain.id && { color: colors.background }
                      ]}
                      numberOfLines={1}
                    >
                      {strain.brand} {strain.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.label}>Rating</Text>
              <View style={styles.ratingRow}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity key={star} onPress={() => setNewReview({ ...newReview, rating: star })}>
                    <Text style={{ fontSize: 32, color: star <= newReview.rating ? colors.accent : colors.textSecondary }}>
                      {star <= newReview.rating ? '★' : '☆'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Effects</Text>
              <View style={styles.optionsContainer}>
                {effects.map((effect) => (
                  <TouchableOpacity
                    key={effect}
                    style={[
                      styles.optionButton,
                      newReview.effects.includes(effect) && styles.optionButtonSelected
                    ]}
                    onPress={() => toggleEffect(effect)}
                  >
                    <Text style={[
                      styles.optionText,
                      newReview.effects.includes(effect) && styles.optionTextSelected
                    ]}>
                      {effect}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Flavors</Text>
              <View style={styles.optionsContainer}>
                {flavors.map((flavor) => (
                  <TouchableOpacity
                    key={flavor}
                    style={[
                      styles.optionButton,
                      newReview.flavors.includes(flavor) && styles.optionButtonSelected
                    ]}
                    onPress={() => toggleFlavor(flavor)}
                  >
                    <Text style={[
                      styles.optionText,
                      newReview.flavors.includes(flavor) && styles.optionTextSelected
                    ]}>
                      {flavor}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Comment</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Your thoughts..."
                placeholderTextColor={colors.textSecondary}
                multiline
                numberOfLines={3}
                value={newReview.comment}
                onChangeText={(text) => setNewReview({ ...newReview, comment: text })}
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity style={styles.cancelButton} onPress={resetForm}>
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveButton} onPress={handleSaveReview}>
                  <Text style={styles.saveButtonText}>{editingReview ? 'Update Review' : 'Save Review'}</Text>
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
  disabledText: {
    opacity: 0.5,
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
    textAlign: 'center',
    paddingHorizontal: spacing.xl,
  },
  reviewCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderLeftWidth: 4,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  reviewStrain: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  ratingContainer: {
    flexDirection: 'row',
    color: colors.accent,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  tag: {
    borderWidth: 1,
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  tagText: {
    color: colors.text,
    fontSize: 12,
  },
  comment: {
    color: colors.textSecondary,
    fontSize: 14,
    marginBottom: spacing.sm,
  },
  date: {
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
    height: 80,
    textAlignVertical: 'top',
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
  strainOptionText: {
    color: colors.text,
    fontSize: 14,
  },
  ratingRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  optionButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionButtonSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  optionText: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  optionTextSelected: {
    color: colors.text,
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
