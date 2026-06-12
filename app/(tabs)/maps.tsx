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

import { MAP_REGIONS } from '../../src/data/mapRegions';
import {
  getAllOfflineMapStatuses,
  importMbtilesFromUri,
  OfflineMapStatus,
} from '../../src/services/mapTileService';
import { useTheme } from '../../src/theme/ThemeContext';

function formatFileSize(bytes: number | null): string {
  if (!bytes) return '—';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function MapsScreen() {
  const { colors } = useTheme();
  const [statuses, setStatuses] = useState<OfflineMapStatus[]>([]);

  const refresh = useCallback(async () => {
    const all = await getAllOfflineMapStatuses();
    setStatuses(all);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleImport = async (regionId: string) => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });

      if (result.canceled || !result.assets?.[0]) return;

      await importMbtilesFromUri(result.assets[0].uri, regionId);
      await refresh();
      Alert.alert('Map Installed', 'Offline tiles are ready for use.');
    } catch (error) {
      Alert.alert('Import Failed', error instanceof Error ? error.message : 'Unknown error');
    }
  };

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.intro, { color: colors.textSecondary }]}>
        Pre-download map regions as MBTiles files while you have internet, then
        import them here. The app works fully offline once tiles are installed.
      </Text>

      {MAP_REGIONS.map((region) => {
        const status = statuses.find((item) => item.regionId === region.id);
        const isInstalled = status?.isInstalled ?? false;

        return (
          <View
            key={region.id}
            style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <View style={styles.header}>
              <Text style={[styles.name, { color: colors.text }]}>{region.name}</Text>
              <View
                style={[
                  styles.badge,
                  { backgroundColor: isInstalled ? colors.success : colors.warning },
                ]}
              >
                <Text style={styles.badgeText}>
                  {isInstalled ? 'Installed' : 'Not Installed'}
                </Text>
              </View>
            </View>

            <Text style={[styles.meta, { color: colors.textSecondary }]}>
              Zoom {region.minZoom}–{region.maxZoom} · {region.mbtilesFileName}
            </Text>
            {isInstalled ? (
              <Text style={[styles.meta, { color: colors.textSecondary }]}>
                Size: {formatFileSize(status?.fileSizeBytes ?? null)}
              </Text>
            ) : null}

            <Pressable
              style={[styles.button, { backgroundColor: colors.primary }]}
              onPress={() => handleImport(region.id)}
            >
              <Text style={styles.buttonText}>
                {isInstalled ? 'Replace MBTiles' : 'Import MBTiles'}
              </Text>
            </Pressable>
          </View>
        );
      })}

      <View style={[styles.helpBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.helpTitle, { color: colors.text }]}>
          How to create MBTiles
        </Text>
        <Text style={[styles.helpText, { color: colors.textSecondary }]}>
          1. Use TileMill, QGIS, or mobac to export a region as .mbtiles{'\n'}
          2. Transfer the file to your device{'\n'}
          3. Import it above for the matching region{'\n'}
          {'\n'}
          Without tiles, the map shows route overlays on a nautical background.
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
  intro: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 4,
  },
  card: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    fontSize: 17,
    fontWeight: '700',
    flex: 1,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  meta: {
    fontSize: 12,
  },
  button: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
  helpBox: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 8,
  },
  helpTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 8,
  },
  helpText: {
    fontSize: 13,
    lineHeight: 20,
  },
});
