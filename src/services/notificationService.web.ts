import { CruiseStop } from '../types/cruise';

const notifiedStops = new Set<string>();

export async function requestNotificationPermissions(): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }

  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;

  const permission = await Notification.requestPermission();
  return permission === 'granted';
}

export async function notifyApproachingPort(
  stop: CruiseStop,
  distanceNm: number,
): Promise<void> {
  const key = `${stop.name}-${Math.floor(distanceNm)}`;
  if (notifiedStops.has(key)) return;

  notifiedStops.add(key);

  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
    new Notification('Approaching Port', {
      body: `${stop.name} is ${distanceNm.toFixed(1)} nautical miles ahead`,
    });
  }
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
