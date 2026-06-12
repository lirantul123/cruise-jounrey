import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { ProgressBar } from '../../src/components/ProgressBar';
import { useCruise, useJourneyStats } from '../../src/hooks/useCruise';
import { useTheme } from '../../src/theme/ThemeContext';
import { formatDuration, formatNm } from '../../src/utils/geo';

function StatCard({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[styles.cardLabel, { color: colors.textSecondary }]}>{label}</Text>
      <Text style={[styles.cardValue, { color: colors.text }]}>{value}</Text>
    </View>
  );
}

export default function StatsScreen() {
  const { colors } = useTheme();
  const { itinerary, progress } = useCruise();
  const stats = useJourneyStats();

  if (!itinerary) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          Select a cruise to view journey statistics.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.title, { color: colors.text }]}>Journey Stats</Text>

      {progress ? (
        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <ProgressBar percent={progress.percentComplete} label="Trip Progress" />
        </View>
      ) : null}

      <View style={styles.grid}>
        <StatCard
          label="Distance Traveled"
          value={stats ? formatNm(stats.distanceTraveledNm) : '—'}
        />
        <StatCard
          label="Total Route"
          value={stats ? formatNm(stats.totalDistanceNm) : '—'}
        />
        <StatCard
          label="Time at Sea"
          value={stats ? formatDuration(stats.timeAtSeaMs) : '—'}
        />
        <StatCard
          label="Avg Speed"
          value={stats ? `${stats.averageSpeedKnots.toFixed(1)} kn` : '—'}
        />
        <StatCard
          label="Ports Visited"
          value={stats ? `${stats.stopsVisited} / ${itinerary.stops.length}` : '—'}
        />
        <StatCard
          label="Next Port"
          value={progress?.nextStop?.name ?? '—'}
        />
      </View>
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
    gap: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
  },
  section: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  card: {
    width: '47%',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    flexGrow: 1,
  },
  cardLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  cardValue: {
    fontSize: 20,
    fontWeight: '700',
  },
});
