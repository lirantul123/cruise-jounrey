import * as Notifications from 'expo-notifications';

import { CruiseStop } from '../types/cruise';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const notifiedStops = new Set<string>();

export async function requestNotificationPermissions(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;

  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function notifyApproachingPort(
  stop: CruiseStop,
  distanceNm: number,
): Promise<void> {
  const key = `${stop.name}-${Math.floor(distanceNm)}`;
  if (notifiedStops.has(key)) return;

  notifiedStops.add(key);

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Approaching Port',
      body: `${stop.name} is ${distanceNm.toFixed(1)} nautical miles ahead`,
      sound: true,
    },
    trigger: null,
  });
}

export function resetProximityNotifications(): void {
  notifiedStops.clear();
}

export async function checkProximityAlerts(
  nextStop: CruiseStop | null,
  distanceNm: number | null,
  thresholdNm: number,
  enabled: boolean,
): Promise<void> {
  if (!enabled || !nextStop || distanceNm === null) return;
  if (distanceNm > thresholdNm) return;

  const hasPermission = await requestNotificationPermissions();
  if (!hasPermission) return;

  await notifyApproachingPort(nextStop, distanceNm);
}
