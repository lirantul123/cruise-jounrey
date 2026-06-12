import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { useTheme } from '../../src/theme/ThemeContext';

export default function SettingsScreen() {
  const { colors, settings, darkMode, toggleDarkMode, updateSettings } = useTheme();

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
    >
      <View style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.rowText}>
          <Text style={[styles.label, { color: colors.text }]}>Dark Mode</Text>
          <Text style={[styles.hint, { color: colors.textSecondary }]}>
            Night sailing theme with dark map background
          </Text>
        </View>
        <Switch value={darkMode} onValueChange={toggleDarkMode} />
      </View>

      <View style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.rowText}>
          <Text style={[styles.label, { color: colors.text }]}>Port Proximity Alerts</Text>
          <Text style={[styles.hint, { color: colors.textSecondary }]}>
            Notify when within {settings.proximityAlertNm} nm of next port
          </Text>
        </View>
        <Switch
          value={settings.notificationsEnabled}
          onValueChange={(value) => updateSettings({ notificationsEnabled: value })}
        />
      </View>

      <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
        Alert Distance (nautical miles)
      </Text>
      <View style={styles.distanceRow}>
        {[5, 10, 20, 50].map((distance) => (
          <Pressable
            key={distance}
            style={[
              styles.distanceButton,
              {
                backgroundColor:
                  settings.proximityAlertNm === distance
                    ? colors.primary
                    : colors.surface,
                borderColor: colors.border,
              },
            ]}
            onPress={() => updateSettings({ proximityAlertNm: distance })}
          >
            <Text
              style={{
                color:
                  settings.proximityAlertNm === distance
                    ? '#fff'
                    : colors.text,
                fontWeight: '600',
              }}
            >
              {distance} nm
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={[styles.infoBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.infoTitle, { color: colors.text }]}>About CruiseJourney</Text>
        <Text style={[styles.infoText, { color: colors.textSecondary }]}>
          Offline-first cruise tracker with MapLibre GL maps, GPS position tracking,
          and local SQLite storage. No internet required after setup.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    paddingBottom: 32,
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  rowText: {
    flex: 1,
    marginRight: 12,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
  },
  hint: {
    fontSize: 12,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 8,
    marginLeft: 4,
  },
  distanceRow: {
    flexDirection: 'row',
    gap: 8,
  },
  distanceButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  infoBox: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 8,
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 13,
    lineHeight: 20,
  },
});
