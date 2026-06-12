import * as Location from 'expo-location';

import { PositionUpdate } from '../types/cruise';

export type LocationCallback = (update: PositionUpdate) => void;

class LocationService {
  private subscription: Location.LocationSubscription | null = null;
  private listeners = new Set<LocationCallback>();
  private lastUpdate: PositionUpdate | null = null;

  async requestPermissions(): Promise<boolean> {
    const { status: foreground } = await Location.requestForegroundPermissionsAsync();
    if (foreground !== 'granted') return false;

    const { status: background } = await Location.requestBackgroundPermissionsAsync();
    return background === 'granted' || foreground === 'granted';
  }

  async getCurrentPosition(): Promise<PositionUpdate | null> {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.BestForNavigation,
      });
      const update = this.toPositionUpdate(location);
      this.lastUpdate = update;
      return update;
    } catch {
      return this.lastUpdate;
    }
  }

  subscribe(callback: LocationCallback): () => void {
    this.listeners.add(callback);
    if (this.lastUpdate) {
      callback(this.lastUpdate);
    }
    return () => {
      this.listeners.delete(callback);
    };
  }

  async startTracking(): Promise<boolean> {
    const hasPermission = await this.requestPermissions();
    if (!hasPermission) return false;

    if (this.subscription) return true;

    this.subscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.BestForNavigation,
        timeInterval: 2000,
        distanceInterval: 5,
      },
      (location) => {
        const update = this.toPositionUpdate(location);
        this.lastUpdate = update;
        this.listeners.forEach((listener) => listener(update));
      },
    );

    return true;
  }

  stopTracking(): void {
    this.subscription?.remove();
    this.subscription = null;
  }

  getLastUpdate(): PositionUpdate | null {
    return this.lastUpdate;
  }

  private toPositionUpdate(location: Location.LocationObject): PositionUpdate {
    return {
      lat: location.coords.latitude,
      lng: location.coords.longitude,
      accuracy: location.coords.accuracy,
      heading: location.coords.heading,
      speed: location.coords.speed,
      timestamp: location.timestamp,
    };
  }
}

export const locationService = new LocationService();
