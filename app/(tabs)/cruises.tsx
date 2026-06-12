import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';

import { BUILTIN_ITINERARIES } from '../../src/data/itineraries';
import {
  deleteItinerary,
  getAllItineraries,
  importItineraryFromJson,
} from '../../src/services/storageService';
import { useCruise } from '../../src/hooks/useCruise';
import { useTheme } from '../../src/theme/ThemeContext';
import { CruiseItinerary } from '../../src/types/cruise';

export default function CruisesScreen() {
  const { colors } = useTheme();
  const { itinerary: activeItinerary, selectItinerary } = useCruise();
  const [itineraries, setItineraries] = useState<CruiseItinerary[]>([]);

  const loadItineraries = useCallback(async () => {
    const all = await getAllItineraries();
    setItineraries(all);
  }, []);

  useEffect(() => {
    loadItineraries();
  }, [loadItineraries]);

  const handleSelect = async (itinerary: CruiseItinerary) => {
    await selectItinerary(itinerary);
    Alert.alert('Cruise Loaded', `${itinerary.tripName} is now your active journey.`);
  };

  const handleImport = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/json',
        copyToCacheDirectory: true,
      });

      if (result.canceled || !result.assets?.[0]) return;

      const response = await fetch(result.assets[0].uri);
      const json = await response.text();
      const imported = await importItineraryFromJson(json);
      await loadItineraries();
      await selectItinerary(imported);
      Alert.alert('Imported', `${imported.tripName} has been added and activated.`);
    } catch (error) {
      Alert.alert('Import Failed', error instanceof Error ? error.message : 'Unknown error');
    }
  };

  const handleDelete = (itinerary: CruiseItinerary) => {
    Alert.alert(
      'Delete Itinerary',
      `Remove "${itinerary.tripName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteItinerary(itinerary.id);
            await loadItineraries();
          },
        },
      ],
    );
  };

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
    >
      <Pressable
        style={[styles.importButton, { backgroundColor: colors.primary }]}
        onPress={handleImport}
      >
        <Text style={styles.importText}>Import JSON Itinerary</Text>
      </Pressable>

      {itineraries.map((itinerary) => {
        const isActive = activeItinerary?.id === itinerary.id;
        return (
          <View
            key={itinerary.id}
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor: isActive ? colors.accent : colors.border,
                borderWidth: isActive ? 2 : 1,
              },
            ]}
          >
            <Text style={[styles.name, { color: colors.text }]}>
              {itinerary.tripName}
            </Text>
            {itinerary.description ? (
              <Text style={[styles.description, { color: colors.textSecondary }]}>
                {itinerary.description}
              </Text>
            ) : null}
            <Text style={[styles.meta, { color: colors.textSecondary }]}>
              {itinerary.stops.length} ports
            </Text>

            <View style={styles.actions}>
              <Pressable
                style={[styles.actionButton, { backgroundColor: colors.primary }]}
                onPress={() => handleSelect(itinerary)}
              >
                <Text style={styles.actionText}>
                  {isActive ? 'Active' : 'Select'}
                </Text>
              </Pressable>
              {!BUILTIN_ITINERARIES.some((builtIn) => builtIn.id === itinerary.id) ? (
                <Pressable
                  style={[styles.actionButton, { backgroundColor: colors.error }]}
                  onPress={() => handleDelete(itinerary)}
                >
                  <Text style={styles.actionText}>Delete</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    paddingBottom: 32,
    gap: 12,
  },
  importButton: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 4,
  },
  importText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  card: {
    padding: 16,
    borderRadius: 12,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  description: {
    fontSize: 13,
    marginBottom: 4,
  },
  meta: {
    fontSize: 12,
    marginBottom: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  actionText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
  },
});
