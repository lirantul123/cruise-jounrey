import type { StyleSpecification } from 'maplibre-gl';

export function buildFallbackStyle(darkMode: boolean): StyleSpecification {
  return {
    version: 8,
    name: 'CruiseJourney Fallback',
    sources: {},
    layers: [
      {
        id: 'background',
        type: 'background',
        paint: {
          'background-color': darkMode ? '#0a1628' : '#1a3a5c',
        },
      },
    ],
  };
}

export function buildFallbackStyleUrl(darkMode: boolean): string {
  return `data:application/json,${encodeURIComponent(JSON.stringify(buildFallbackStyle(darkMode)))}`;
}

export function buildOfflineStyle(mbtilesPath: string, darkMode: boolean): StyleSpecification {
  return {
    version: 8,
    name: 'CruiseJourney Offline',
    sources: {
      'offline-tiles': {
        type: 'raster',
        tiles: [`mbtiles://${mbtilesPath}/{z}/{x}/{y}`],
        tileSize: 256,
      },
    },
    layers: [
      {
        id: 'background',
        type: 'background',
        paint: {
          'background-color': darkMode ? '#0a1628' : '#a8d4f0',
        },
      },
      {
        id: 'offline-tiles',
        type: 'raster',
        source: 'offline-tiles',
        minzoom: 0,
        maxzoom: 22,
      },
    ],
  };
}

/** HTTPS style for native when online and no MBTiles installed */
export const NATIVE_ONLINE_STYLE_URL = 'https://demotiles.maplibre.org/style.json';

export const WEB_ONLINE_STYLE_URL = NATIVE_ONLINE_STYLE_URL;

export const WEB_OFFLINE_STYLE_URL = 'offline-web-fallback';

export function resolveWebMapStyle(
  styleUrl: string | StyleSpecification,
  darkMode: boolean,
): string | StyleSpecification {
  if (typeof styleUrl !== 'string') {
    return styleUrl;
  }
  if (styleUrl === WEB_OFFLINE_STYLE_URL) {
    return buildFallbackStyle(darkMode);
  }
  return styleUrl;
}
