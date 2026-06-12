import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme/ThemeContext';
import { CruiseStop } from '../types/cruise';

interface TimelineViewProps {
  stops: CruiseStop[];
  currentStopIndex: number;
}

function formatDate(iso?: string): string {
  if (!iso) return '—';
  const date = new Date(iso);
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function TimelineView({ stops, currentStopIndex }: TimelineViewProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      {stops.map((stop, index) => {
        const isPast = index < currentStopIndex;
        const isCurrent = index === currentStopIndex;
        const isLast = index === stops.length - 1;

        return (
          <View key={`${stop.name}-${index}`} style={styles.row}>
            <View style={styles.indicatorColumn}>
              <View
                style={[
                  styles.dot,
                  {
                    backgroundColor: isCurrent
                      ? colors.accent
                      : isPast
                        ? colors.success
                        : colors.border,
                    borderColor: isCurrent ? colors.accent : colors.primary,
                  },
                  isCurrent && styles.currentDot,
                ]}
              />
              {!isLast ? (
                <View
                  style={[
                    styles.line,
                    {
                      backgroundColor: isPast ? colors.success : colors.border,
                    },
                  ]}
                />
              ) : null}
            </View>

            <View
              style={[
                styles.content,
                { backgroundColor: colors.surface, borderColor: colors.border },
                isCurrent && { borderColor: colors.accent, borderWidth: 2 },
              ]}
            >
              <View style={styles.header}>
                <Text style={[styles.portName, { color: colors.text }]}>
                  {stop.name}
                </Text>
                {isCurrent ? (
                  <View style={[styles.badge, { backgroundColor: colors.accent }]}>
                    <Text style={styles.badgeText}>Next</Text>
                  </View>
                ) : null}
                {isPast && !isCurrent ? (
                  <View style={[styles.badge, { backgroundColor: colors.success }]}>
                    <Text style={styles.badgeText}>Visited</Text>
                  </View>
                ) : null}
              </View>
              {stop.description ? (
                <Text style={[styles.description, { color: colors.textSecondary }]}>
                  {stop.description}
                </Text>
              ) : null}
              <Text style={[styles.time, { color: colors.textSecondary }]}>
                ETA: {formatDate(stop.estimatedArrival)}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
  },
  row: {
    flexDirection: 'row',
    minHeight: 80,
  },
  indicatorColumn: {
    width: 24,
    alignItems: 'center',
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    marginTop: 16,
  },
  currentDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    marginTop: 14,
  },
  line: {
    width: 2,
    flex: 1,
    marginVertical: 4,
  },
  content: {
    flex: 1,
    marginLeft: 12,
    marginBottom: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  portName: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  description: {
    fontSize: 13,
    marginBottom: 4,
  },
  time: {
    fontSize: 12,
  },
});
