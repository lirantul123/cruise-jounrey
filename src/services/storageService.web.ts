import { BUILTIN_ITINERARIES } from '../data/itineraries';
import { AppSettings, CruiseItinerary } from '../types/cruise';

const STORAGE_KEY = 'cruisejourney-web';

interface WebStore {
  itineraries: Record<string, { data: CruiseItinerary; isBuiltin: boolean; createdAt: number }>;
  activeItineraryId: string | null;
  journeyStartedAt: number | null;
  positionHistory: Array<{
    lat: number;
    lng: number;
    accuracy: number | null;
    speed: number | null;
    recordedAt: number;
  }>;
  settings: AppSettings | null;
}

const DEFAULT_SETTINGS: AppSettings = {
  darkMode: false,
  proximityAlertNm: 10,
  notificationsEnabled: true,
};

function readStore(): WebStore {
  if (typeof localStorage === 'undefined') {
    return createEmptyStore();
  }

  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return createEmptyStore();

  try {
    return JSON.parse(raw) as WebStore;
  } catch {
    return createEmptyStore();
  }
}

function writeStore(store: WebStore): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

function createEmptyStore(): WebStore {
  return {
    itineraries: {},
    activeItineraryId: null,
    journeyStartedAt: null,
    positionHistory: [],
    settings: null,
  };
}

function ensureSeeded(store: WebStore): WebStore {
  let changed = false;

  for (const itinerary of BUILTIN_ITINERARIES) {
    if (!store.itineraries[itinerary.id]) {
      store.itineraries[itinerary.id] = {
        data: itinerary,
        isBuiltin: true,
        createdAt: Date.now(),
      };
      changed = true;
    }
  }

  if (changed) writeStore(store);
  return store;
}

function getStore(): WebStore {
  return ensureSeeded(readStore());
}

export async function getAllItineraries(): Promise<CruiseItinerary[]> {
  const store = getStore();
  return Object.values(store.itineraries)
    .sort((a, b) => {
      if (a.isBuiltin !== b.isBuiltin) return a.isBuiltin ? -1 : 1;
      return a.createdAt - b.createdAt;
    })
    .map((entry) => entry.data);
}

export async function saveItinerary(itinerary: CruiseItinerary): Promise<void> {
  const store = getStore();
  store.itineraries[itinerary.id] = {
    data: itinerary,
    isBuiltin: false,
    createdAt: store.itineraries[itinerary.id]?.createdAt ?? Date.now(),
  };
  writeStore(store);
}

export async function deleteItinerary(id: string): Promise<void> {
  const store = getStore();
  const entry = store.itineraries[id];
  if (!entry || entry.isBuiltin) return;

  delete store.itineraries[id];
  if (store.activeItineraryId === id) {
    store.activeItineraryId = null;
    store.journeyStartedAt = null;
  }
  writeStore(store);
}

export async function getActiveItineraryId(): Promise<string | null> {
  return getStore().activeItineraryId;
}

export async function setActiveItinerary(id: string): Promise<void> {
  const store = getStore();
  store.activeItineraryId = id;
  store.journeyStartedAt = Date.now();
  writeStore(store);
}

export async function getActiveItinerary(): Promise<CruiseItinerary | null> {
  const store = getStore();
  if (!store.activeItineraryId) return null;
  return store.itineraries[store.activeItineraryId]?.data ?? null;
}

export async function getJourneyStartTime(): Promise<number | null> {
  return getStore().journeyStartedAt;
}

export async function recordPosition(
  lat: number,
  lng: number,
  accuracy: number | null,
  speed: number | null,
): Promise<void> {
  const store = getStore();
  store.positionHistory.push({
    lat,
    lng,
    accuracy,
    speed,
    recordedAt: Date.now(),
  });
  writeStore(store);
}

export async function getPositionHistory(): Promise<
  Array<{ lat: number; lng: number; speed: number | null; recordedAt: number }>
> {
  return getStore().positionHistory.map((point) => ({
    lat: point.lat,
    lng: point.lng,
    speed: point.speed,
    recordedAt: point.recordedAt,
  }));
}

export async function clearPositionHistory(): Promise<void> {
  const store = getStore();
  store.positionHistory = [];
  writeStore(store);
}

export async function getSettings(): Promise<AppSettings> {
  const store = getStore();
  return { ...DEFAULT_SETTINGS, ...store.settings };
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  const store = getStore();
  store.settings = settings;
  writeStore(store);
}

export async function importItineraryFromJson(json: string): Promise<CruiseItinerary> {
  const parsed = JSON.parse(json) as Partial<CruiseItinerary>;

  if (!parsed.tripName || !Array.isArray(parsed.stops) || parsed.stops.length === 0) {
    throw new Error('Invalid itinerary: requires tripName and at least one stop');
  }

  const itinerary: CruiseItinerary = {
    id: parsed.id ?? `custom-${Date.now()}`,
    tripName: parsed.tripName,
    description: parsed.description,
    stops: parsed.stops.map((stop) => ({
      name: stop.name,
      lat: stop.lat,
      lng: stop.lng,
      estimatedArrival: stop.estimatedArrival,
      estimatedDeparture: stop.estimatedDeparture,
      description: stop.description,
    })),
    routePath: parsed.routePath,
    region: parsed.region,
  };

  await saveItinerary(itinerary);
  return itinerary;
}
