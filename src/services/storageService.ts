import * as SQLite from 'expo-sqlite';

import { BUILTIN_ITINERARIES } from '../data/itineraries';
import { AppSettings, CruiseItinerary } from '../types/cruise';

const DB_NAME = 'cruisejourney.db';

let db: SQLite.SQLiteDatabase | null = null;

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    db = await SQLite.openDatabaseAsync(DB_NAME);
    await db.execAsync(`
      PRAGMA journal_mode = WAL;

      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS itineraries (
        id TEXT PRIMARY KEY NOT NULL,
        data TEXT NOT NULL,
        is_builtin INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS active_cruise (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        itinerary_id TEXT NOT NULL,
        started_at INTEGER
      );

      CREATE TABLE IF NOT EXISTS position_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        lat REAL NOT NULL,
        lng REAL NOT NULL,
        accuracy REAL,
        speed REAL,
        recorded_at INTEGER NOT NULL
      );
    `);
    await seedBuiltinItineraries();
  }
  return db;
}

async function seedBuiltinItineraries(): Promise<void> {
  const database = await getDb();
  for (const itinerary of BUILTIN_ITINERARIES) {
    const existing = await database.getFirstAsync<{ id: string }>(
      'SELECT id FROM itineraries WHERE id = ?',
      [itinerary.id],
    );
    if (!existing) {
      await database.runAsync(
        'INSERT INTO itineraries (id, data, is_builtin, created_at) VALUES (?, ?, 1, ?)',
        [itinerary.id, JSON.stringify(itinerary), Date.now()],
      );
    }
  }
}

export async function getAllItineraries(): Promise<CruiseItinerary[]> {
  const database = await getDb();
  const rows = await database.getAllAsync<{ data: string }>(
    'SELECT data FROM itineraries ORDER BY is_builtin DESC, created_at ASC',
  );
  return rows.map((row) => JSON.parse(row.data) as CruiseItinerary);
}

export async function saveItinerary(itinerary: CruiseItinerary): Promise<void> {
  const database = await getDb();
  await database.runAsync(
    `INSERT INTO itineraries (id, data, is_builtin, created_at)
     VALUES (?, ?, 0, ?)
     ON CONFLICT(id) DO UPDATE SET data = excluded.data`,
    [itinerary.id, JSON.stringify(itinerary), Date.now()],
  );
}

export async function deleteItinerary(id: string): Promise<void> {
  const database = await getDb();
  await database.runAsync(
    'DELETE FROM itineraries WHERE id = ? AND is_builtin = 0',
    [id],
  );
}

export async function getActiveItineraryId(): Promise<string | null> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ itinerary_id: string }>(
    'SELECT itinerary_id FROM active_cruise WHERE id = 1',
  );
  return row?.itinerary_id ?? null;
}

export async function setActiveItinerary(id: string): Promise<void> {
  const database = await getDb();
  await database.runAsync(
    `INSERT INTO active_cruise (id, itinerary_id, started_at)
     VALUES (1, ?, ?)
     ON CONFLICT(id) DO UPDATE SET itinerary_id = excluded.itinerary_id, started_at = excluded.started_at`,
    [id, Date.now()],
  );
}

export async function getActiveItinerary(): Promise<CruiseItinerary | null> {
  const id = await getActiveItineraryId();
  if (!id) return null;

  const database = await getDb();
  const row = await database.getFirstAsync<{ data: string }>(
    'SELECT data FROM itineraries WHERE id = ?',
    [id],
  );
  return row ? (JSON.parse(row.data) as CruiseItinerary) : null;
}

export async function getJourneyStartTime(): Promise<number | null> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ started_at: number | null }>(
    'SELECT started_at FROM active_cruise WHERE id = 1',
  );
  return row?.started_at ?? null;
}

export async function recordPosition(
  lat: number,
  lng: number,
  accuracy: number | null,
  speed: number | null,
): Promise<void> {
  const database = await getDb();
  await database.runAsync(
    'INSERT INTO position_history (lat, lng, accuracy, speed, recorded_at) VALUES (?, ?, ?, ?, ?)',
    [lat, lng, accuracy, speed, Date.now()],
  );
}

export async function getPositionHistory(): Promise<
  Array<{ lat: number; lng: number; speed: number | null; recordedAt: number }>
> {
  const database = await getDb();
  const rows = await database.getAllAsync<{
    lat: number;
    lng: number;
    speed: number | null;
    recorded_at: number;
  }>('SELECT lat, lng, speed, recorded_at FROM position_history ORDER BY recorded_at ASC');

  return rows.map((row) => ({
    lat: row.lat,
    lng: row.lng,
    speed: row.speed,
    recordedAt: row.recorded_at,
  }));
}

export async function clearPositionHistory(): Promise<void> {
  const database = await getDb();
  await database.runAsync('DELETE FROM position_history');
}

const DEFAULT_SETTINGS: AppSettings = {
  darkMode: false,
  proximityAlertNm: 10,
  notificationsEnabled: true,
};

export async function getSettings(): Promise<AppSettings> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ value: string }>(
    'SELECT value FROM settings WHERE key = ?',
    ['app_settings'],
  );
  if (!row) return DEFAULT_SETTINGS;
  return { ...DEFAULT_SETTINGS, ...JSON.parse(row.value) };
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  const database = await getDb();
  await database.runAsync(
    `INSERT INTO settings (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    ['app_settings', JSON.stringify(settings)],
  );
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
