import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';

import { getMapRegionForItinerary } from '../data/mapRegions';
import { calculateJourneyProgress } from '../services/journeyService';
import { locationService } from '../services/locationService';
import { checkProximityAlerts } from '../services/notificationService';
import {
  getActiveItinerary,
  getJourneyStartTime,
  getPositionHistory,
  recordPosition,
  setActiveItinerary as persistActiveItinerary,
} from '../services/storageService';
import {
  CruiseItinerary,
  JourneyProgress,
  PositionUpdate,
} from '../types/cruise';
import { useTheme } from '../theme/ThemeContext';

interface CruiseContextValue {
  itinerary: CruiseItinerary | null;
  position: PositionUpdate | null;
  progress: JourneyProgress | null;
  mapRegionId: string | undefined;
  isTracking: boolean;
  isLoading: boolean;
  selectItinerary: (itinerary: CruiseItinerary) => Promise<void>;
  startTracking: () => Promise<boolean>;
  stopTracking: () => void;
  refresh: () => Promise<void>;
}

const CruiseContext = createContext<CruiseContextValue | null>(null);

export function CruiseProvider({ children }: { children: ReactNode }) {
  const { settings } = useTheme();
  const [itinerary, setItinerary] = useState<CruiseItinerary | null>(null);
  const [position, setPosition] = useState<PositionUpdate | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const progress = itinerary
    ? calculateJourneyProgress(itinerary, position)
    : null;

  const mapRegionId = itinerary
    ? getMapRegionForItinerary(itinerary.id)?.id
    : undefined;

  const refresh = useCallback(async () => {
    const active = await getActiveItinerary();
    setItinerary(active);
  }, []);

  useEffect(() => {
    refresh().finally(() => setIsLoading(false));
  }, [refresh]);

  useEffect(() => {
    const unsubscribe = locationService.subscribe((update) => {
      setPosition(update);
      recordPosition(update.lat, update.lng, update.accuracy, update.speed);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!progress || !settings.notificationsEnabled) return;

    checkProximityAlerts(
      progress.nextStop,
      progress.distanceToNextStopNm,
      settings.proximityAlertNm,
      settings.notificationsEnabled,
    );
  }, [progress, settings]);

  const selectItinerary = async (selected: CruiseItinerary) => {
    await persistActiveItinerary(selected.id);
    setItinerary(selected);
  };

  const startTracking = async () => {
    const started = await locationService.startTracking();
    setIsTracking(started);
    if (started) {
      const current = await locationService.getCurrentPosition();
      if (current) setPosition(current);
    }
    return started;
  };

  const stopTracking = () => {
    locationService.stopTracking();
    setIsTracking(false);
  };

  return (
    <CruiseContext.Provider
      value={{
        itinerary,
        position,
        progress,
        mapRegionId,
        isTracking,
        isLoading,
        selectItinerary,
        startTracking,
        stopTracking,
        refresh,
      }}
    >
      {children}
    </CruiseContext.Provider>
  );
}

export function useCruise() {
  const context = useContext(CruiseContext);
  if (!context) {
    throw new Error('useCruise must be used within CruiseProvider');
  }
  return context;
}

export function useJourneyStats() {
  const { itinerary } = useCruise();
  const [stats, setStats] = useState<Awaited<ReturnType<typeof loadStats>> | null>(null);

  async function loadStats() {
    if (!itinerary) return null;
    const { calculateJourneyStats } = await import('../services/journeyService');
    const history = await getPositionHistory();
    const startedAt = await getJourneyStartTime();
    return calculateJourneyStats(itinerary, history, startedAt);
  }

  useEffect(() => {
    loadStats().then(setStats);
    const interval = setInterval(() => {
      loadStats().then(setStats);
    }, 5000);
    return () => clearInterval(interval);
  }, [itinerary]);

  return stats;
}
