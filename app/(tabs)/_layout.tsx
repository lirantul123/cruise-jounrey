import { Tabs } from 'expo-router';
import { Text } from 'react-native';

import { useTheme } from '../../src/theme/ThemeContext';

function TabIcon({ label }: { label: string }) {
  const { colors } = useTheme();
  return <Text style={{ fontSize: 18, color: colors.primary }}>{label}</Text>;
}

export default function TabLayout() {
  const { colors } = useTheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: '700' },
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
  );
}
