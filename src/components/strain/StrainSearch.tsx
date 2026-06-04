import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { strainColors } from '../../constants/theme';
import { Strain } from '../../types';
import { searchStrains } from '../../services/database';
import { useTheme } from '../../contexts/themeContext';

interface StrainSearchProps {
  onSelect: (strain: Strain) => void;
  onAddNew: (query: string) => void;
}

export const StrainSearch: React.FC<StrainSearchProps> = ({ onSelect, onAddNew }) => {
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Strain[]>([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    const search = async () => {
      if (query.length < 2) {
        setResults([]);
        return;
      }
      setLoading(true);
      try {
        const strains = await searchStrains(query);
        setResults(strains);
      } catch (e) {
        setError('Failed to search strains');
        console.error('Search error:', e);
      } finally {
        setLoading(false);
      }
    };

    const debounce = setTimeout(search, 300);
    return () => clearTimeout(debounce);
  }, [query]);

  const handleSelect = (strain: Strain) => {
    setQuery(`${strain.brand} ${strain.name}`);
    setShowResults(false);
    onSelect(strain);
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
        placeholder="Search strain or add new..."
        placeholderTextColor={colors.textSecondary}
        value={query}
        onChangeText={(text) => {
          setQuery(text);
          setShowResults(true);
        }}
        onFocus={() => setShowResults(true)}
      />
      
      {loading && (
        <ActivityIndicator size="small" color={colors.primary} style={styles.loader} />
      )}

      {showResults && query.length > 0 && (
        <View style={[styles.resultsContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {error ? (
            <View style={styles.errorContainer}>
              <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
            </View>
          ) : results.length > 0 ? (
            <FlatList
              data={results}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.resultItem, { borderBottomColor: colors.border }]}
                  onPress={() => handleSelect(item)}
                >
                  <View style={[styles.typeDot, { backgroundColor: strainColors[item.type] }]} />
                  <View style={styles.resultInfo}>
                    <Text style={[styles.resultName, { color: colors.text }]}>{item.brand} {item.name}</Text>
                    <Text style={[styles.resultDetails, { color: colors.textSecondary }]}>
                      {item.type} • THC: {item.thcLevel}% • CBD: {item.cbdLevel}%
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
              keyboardShouldPersistTaps="handled"
            />
          ) : (
            !loading && (
              <TouchableOpacity
                style={styles.addNewButton}
                onPress={() => {
                  setShowResults(false);
                  onAddNew(query);
                }}
              >
                <Text style={[styles.addNewText, { color: colors.primary }]}>+ Add "{query}" as new strain</Text>
              </TouchableOpacity>
            )
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    zIndex: 100,
  },
  input: {
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
  },
  loader: {
    position: 'absolute',
    right: 12,
    top: 12,
  },
  resultsContainer: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    borderRadius: 8,
    marginTop: 4,
    maxHeight: 300,
    borderWidth: 1,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
  },
  typeDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  resultInfo: {
    flex: 1,
  },
  resultName: {
    fontSize: 16,
    fontWeight: '500',
  },
  resultDetails: {
    fontSize: 12,
    marginTop: 2,
  },
  addNewButton: {
    padding: 16,
    alignItems: 'center',
  },
  addNewText: {
    fontSize: 16,
    fontWeight: '500',
  },
  errorContainer: {
    padding: 16,
    alignItems: 'center',
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
  },
});
