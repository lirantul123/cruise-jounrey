import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { TimelineView } from '../../src/components/TimelineView';
import { useCruise } from '../../src/hooks/useCruise';
import { useTheme } from '../../src/theme/ThemeContext';

export default function TimelineScreen() {
  const { colors } = useTheme();
  const { itinerary, progress } = useCruise();

  if (!itinerary) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          Select a cruise from the Cruises tab to view the timeline.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.title, { color: colors.text }]}>
        {itinerary.tripName}
      </Text>
      {itinerary.description ? (
        <Text style={[styles.description, { color: colors.textSecondary }]}>
          {itinerary.description}
        </Text>
      ) : null}
      <TimelineView
        stops={itinerary.stops}
        currentStopIndex={progress?.nextStopIndex ?? 0}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 15,
    textAlign: 'center',
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    marginBottom: 16,
  },
});
