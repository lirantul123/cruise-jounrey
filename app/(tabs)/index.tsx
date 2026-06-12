import { useEffect } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';

import { CruiseMap } from '../../src/components/CruiseMap';
import { ProgressBar } from '../../src/components/ProgressBar';
import { useCruise } from '../../src/hooks/useCruise';
import { useTheme } from '../../src/theme/ThemeContext';
import { formatNm } from '../../src/utils/geo';

export default function MapScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const {
    itinerary,
    position,
    progress,
    mapRegionId,
    isTracking,
    isLoading,
    startTracking,
    stopTracking,
  } = useCruise();

  useEffect(() => {
    if (itinerary && !isTracking) {
      startTracking();
    }
  }, [itinerary]);

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!itinerary) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <Text style={[styles.emptyTitle, { color: colors.text }]}>
          No cruise selected
        </Text>
        <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
          Choose a built-in itinerary or import your own JSON file.
        </Text>
        <Pressable
          style={[styles.button, { backgroundColor: colors.primary }]}
          onPress={() => router.push('/cruises')}
        >
          <Text style={styles.buttonText}>Select Cruise</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CruiseMap
        itinerary={itinerary}
        position={position}
        nextStopIndex={progress?.nextStopIndex ?? 0}
        mapRegionId={mapRegionId}
      />

      <View style={[styles.overlay, { backgroundColor: colors.mapOverlay }]}>
        <Text style={[styles.tripName, { color: colors.text }]}>
          {itinerary.tripName}
        </Text>
        {progress ? (
          <>
            <ProgressBar percent={progress.percentComplete} label="Journey Progress" />
            <View style={styles.statsRow}>
              <Text style={[styles.stat, { color: colors.textSecondary }]}>
                Next: {progress.nextStop?.name ?? '—'}
              </Text>
              {progress.distanceToNextStopNm !== null ? (
                <Text style={[styles.stat, { color: colors.accent }]}>
                  {formatNm(progress.distanceToNextStopNm)} away
                </Text>
              ) : null}
            </View>
          </>
        ) : null}

        <Pressable
          style={[
            styles.trackingButton,
            { backgroundColor: isTracking ? colors.error : colors.success },
          ]}
          onPress={isTracking ? stopTracking : startTracking}
        >
          <Text style={styles.buttonText}>
            {isTracking ? 'Stop GPS' : 'Start GPS'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
  },
  emptySubtitle: {
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 8,
  },
  button: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  overlay: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    padding: 14,
    borderRadius: 14,
    gap: 8,
  },
  tripName: {
    fontSize: 17,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stat: {
    fontSize: 13,
  },
  trackingButton: {
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 4,
  },
});
