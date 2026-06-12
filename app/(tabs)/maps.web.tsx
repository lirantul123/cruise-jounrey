import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { MAP_REGIONS } from '../../src/data/mapRegions';
import { useTheme } from '../../src/theme/ThemeContext';

export default function MapsScreen() {
  const { colors } = useTheme();

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.title, { color: colors.text }]}>Maps on Web</Text>
      <Text style={[styles.intro, { color: colors.textSecondary }]}>
        The web version uses MapLibre GL with online tiles when connected. Cruise
        routes, port markers, and browser GPS tracking all work in the browser.
      </Text>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Offline MBTiles</Text>
        <Text style={[styles.cardText, { color: colors.textSecondary }]}>
          MBTiles import is available in the iOS and Android apps. On web, install
          the mobile app to pre-download map regions for fully offline use at sea.
        </Text>
      </View>

      {MAP_REGIONS.map((region) => (
        <View
          key={region.id}
          style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <Text style={[styles.name, { color: colors.text }]}>{region.name}</Text>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>
            Zoom {region.minZoom}–{region.maxZoom}
          </Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    paddingBottom: 32,
    gap: 12,
    maxWidth: 800,
    alignSelf: 'center',
    width: '100%',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
  },
  intro: {
    fontSize: 14,
    lineHeight: 20,
  },
  card: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  cardText: {
    fontSize: 13,
    lineHeight: 20,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
  },
  meta: {
    fontSize: 12,
  },
});
