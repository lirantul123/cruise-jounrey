import { Tabs } from 'expo-router';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../../src/theme/ThemeContext';

function TabIcon({ label }: { label: string }) {
  const { colors } = useTheme();
  return <Text style={{ fontSize: 18, color: colors.primary }}>{label}</Text>;
}

export default function TabLayout() {
  const { colors } = useTheme();
  const isWeb = Platform.OS === 'web';

  return (
    <View style={isWeb ? webStyles.shell : undefined}>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textSecondary,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            ...(isWeb ? { maxWidth: 1200, alignSelf: 'center', width: '100%' } : {}),
          },
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: '700' },
          sceneStyle: isWeb ? webStyles.scene : undefined,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Map',
            tabBarIcon: () => <TabIcon label="🗺" />,
          }}
        />
        <Tabs.Screen
          name="timeline"
          options={{
            title: 'Timeline',
            tabBarIcon: () => <TabIcon label="📅" />,
          }}
        />
        <Tabs.Screen
          name="stats"
          options={{
            title: 'Stats',
            tabBarIcon: () => <TabIcon label="📊" />,
          }}
        />
        <Tabs.Screen
          name="cruises"
          options={{
            title: 'Cruises',
            tabBarIcon: () => <TabIcon label="🚢" />,
          }}
        />
        <Tabs.Screen
          name="maps"
          options={{
            title: 'Maps',
            tabBarIcon: () => <TabIcon label="📦" />,
          }}
        />
        <Tabs.Screen
          name="settings"
          options={{
            title: 'Settings',
            tabBarIcon: () => <TabIcon label="⚙️" />,
          }}
        />
      </Tabs>
    </View>
  );
}

const webStyles = StyleSheet.create({
  shell: {
    flex: 1,
    width: '100%',
    maxWidth: 1200,
    alignSelf: 'center',
    minHeight: '100vh' as unknown as number,
  },
  scene: {
    maxWidth: 1200,
    alignSelf: 'center',
    width: '100%',
  },
});
