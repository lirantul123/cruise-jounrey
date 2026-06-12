# CruiseJourney

Cross-platform app for tracking and visualizing a sailing/cruise journey on an interactive **offline-first** map.

Built with **React Native (Expo)** · **MapLibre GL** · **SQLite** · **TypeScript**

## Features

- **Offline map tiles** — Import MBTiles regions; no internet required at sea
- **Cruise itineraries** — Built-in templates + JSON import
- **Live GPS tracking** — Real-time position marker with smooth camera follow
- **Route visualization** — Polyline between ports, next-destination highlight, progress %
- **Timeline view** — Port schedule with ETA and visit status
- **Journey stats** — Distance traveled, time at sea, average speed
- **Proximity alerts** — Notifications when approaching the next port
- **Dark mode** — Night sailing theme
- **Web version** — Run in the browser for quick demos (no device required)

## Screenshots

| Map | Timeline | Stats |
|-----|----------|-------|
| Interactive route map with GPS | Port-by-port schedule | Distance, speed, progress |

## Quick Start

### Web (fastest — no Xcode needed)

```bash
git clone https://github.com/lirantul123/cruise-jounrey.git
cd cruise-jounrey
npm install
npm run web
```

Open **http://localhost:8081** in your browser.

### Mobile (iOS / Android)

MapLibre requires a **development build** — Expo Go is not supported.

```bash
npm install
npx expo prebuild
npx expo run:ios      # simulator
npx expo run:android
```

For day-to-day JS development after the initial build:

```bash
npm start
```

## Run on a Physical iPhone

1. **Add your Apple ID in Xcode** → Settings → Accounts
2. Open the project: `open ios/CruiseJourney.xcworkspace`
3. Select **CruiseJourney** target → **Signing & Capabilities**
4. Enable **Automatically manage signing** and choose your **Team**
5. On iPhone: enable **Developer Mode** (Settings → Privacy & Security)
6. Connect iPhone via USB, then from the project folder:

```bash
npx expo run:ios --device
```

If the app won't open after install: **Settings → General → VPN & Device Management** → Trust your developer certificate.

## Project Structure

```
app/(tabs)/           # Expo Router screens — Map, Timeline, Stats, Cruises, Maps, Settings
src/
  components/         # CruiseMap, TimelineView, ProgressBar
  data/itineraries/   # Built-in cruise JSON templates
  services/           # GPS, storage, maps, notifications
  hooks/              # CruiseProvider context
  theme/              # Light / dark theme
assets/
  data/               # Example itinerary JSON
  maps/               # Optional bundled .mbtiles files
```

## Adding a Cruise Itinerary

### Built-in templates

Add a JSON file under `src/data/itineraries/` and register it in `src/data/itineraries/index.ts`.

### Import at runtime

Use **Cruises → Import JSON Itinerary** with this schema:

```json
{
  "id": "my-cruise",
  "tripName": "My Cruise",
  "stops": [
    { "name": "Port A", "lat": 50.90, "lng": -1.40, "estimatedArrival": "2026-06-01T08:00:00Z" },
    { "name": "Port B", "lat": 62.47, "lng": 6.15 }
  ],
  "routePath": [
    { "lat": 50.90, "lng": -1.40 },
    { "lat": 62.47, "lng": 6.15 }
  ]
}
```

See [`assets/data/example-itinerary.json`](assets/data/example-itinerary.json) for a full example.

## Offline Maps (MBTiles)

1. While online, generate or download an MBTiles file for your cruise region
2. Open **Maps** tab → **Import MBTiles**
3. Tiles are stored locally on device

Generate tiles with [tilemaker](https://github.com/systemed/tilemaker):

```bash
chmod +x scripts/generate-mbtiles.sh
./scripts/generate-mbtiles.sh norway-latest.osm.pbf norwegian-coast.mbtiles
```

Without MBTiles, the map shows route overlays and GPS on online tiles (or a nautical background when offline).

## Built-in Cruises

1. **Norway Fjords Cruise** — Southampton → Tromsø (6 ports)
2. **Western Mediterranean Cruise** — Barcelona → Palermo (5 ports)

## Platform Comparison

| Feature | Web | iOS / Android |
|---------|-----|---------------|
| Interactive map | Online MapLibre tiles | Offline MBTiles + online fallback |
| GPS tracking | Browser geolocation | Native GPS |
| Timeline, stats, settings | Yes | Yes |
| MBTiles import | — | Yes |
| Offline at sea | Route overlays only | Full offline maps |

## Architecture

| Layer | Responsibility |
|-------|----------------|
| `locationService` | GPS permissions, position updates |
| `mapTileService` | MBTiles install, map style resolution |
| `storageService` | SQLite (mobile) / localStorage (web) |
| `journeyService` | Progress %, stats, route bounds |
| `notificationService` | Port proximity alerts |

## Tech Stack

- [Expo SDK 56](https://docs.expo.dev/)
- [MapLibre GL](https://maplibre.org/) — native + web
- [expo-router](https://docs.expo.dev/router/introduction/) — file-based navigation
- [expo-sqlite](https://docs.expo.dev/versions/latest/sdk/sqlite/) — local persistence
- [expo-location](https://docs.expo.dev/versions/latest/sdk/location/) — GPS

## License

MIT — see [LICENSE](LICENSE)
