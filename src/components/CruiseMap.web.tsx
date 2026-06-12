import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import maplibregl from 'maplibre-gl';

import { buildRoutePath, getMapBounds } from '../services/journeyService';
import { resolveMapStyle } from '../services/mapTileService';
import { useTheme } from '../theme/ThemeContext';
import { CruiseItinerary, PositionUpdate } from '../types/cruise';
import { toGeoJsonFeatureCollection, toGeoJsonLineString } from '../utils/geo';
import { resolveWebMapStyle, WEB_OFFLINE_STYLE_URL } from '../utils/mapStyles';

import 'maplibre-gl/dist/maplibre-gl.css';

interface CruiseMapProps {
  itinerary: CruiseItinerary;
  position: PositionUpdate | null;
  nextStopIndex: number;
  mapRegionId?: string;
}

export function CruiseMap({
  itinerary,
  position,
  nextStopIndex,
  mapRegionId,
}: CruiseMapProps) {
  const { colors, darkMode } = useTheme();
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [styleUrl, setStyleUrl] = useState<string | import('@maplibre/maplibre-gl-style-spec').StyleSpecification | null>(null);
  const [hasOfflineTiles, setHasOfflineTiles] = useState(false);
  const [mapReady, setMapReady] = useState(false);

  const routePath = useMemo(() => buildRoutePath(itinerary), [itinerary]);
  const routeGeoJson = useMemo(
    () => ({
      type: 'Feature' as const,
      properties: {},
      geometry: toGeoJsonLineString(routePath),
    }),
    [routePath],
  );
  const stopsGeoJson = useMemo(() => toGeoJsonFeatureCollection(itinerary.stops), [itinerary.stops]);
  const bounds = useMemo(() => getMapBounds(itinerary), [itinerary]);

  useEffect(() => {
    resolveMapStyle(mapRegionId, darkMode).then(({ mapStyle: url, hasOfflineTiles: offline }) => {
      setStyleUrl(url);
      setHasOfflineTiles(offline);
    });
  }, [mapRegionId, darkMode]);

  useEffect(() => {
    if (!mapContainerRef.current || !styleUrl) return;

    const style = resolveWebMapStyle(styleUrl, darkMode);
    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style,
      center: [(bounds[0] + bounds[2]) / 2, (bounds[1] + bounds[3]) / 2],
      zoom: 4,
      attributionControl: { compact: true },
    });

    map.addControl(new maplibregl.NavigationControl(), 'top-right');
    mapRef.current = map;

    map.on('load', () => {
      map.addSource('route', {
        type: 'geojson',
        data: routeGeoJson,
      });
      map.addLayer({
        id: 'route-line',
        type: 'line',
        source: 'route',
        paint: {
          'line-color': colors.routeLine,
          'line-width': 3,
          'line-opacity': 0.85,
        },
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
      });

      map.addSource('stops', {
        type: 'geojson',
        data: stopsGeoJson,
      });
      map.addLayer({
        id: 'stop-circles',
        type: 'circle',
        source: 'stops',
        paint: {
          'circle-radius': [
            'case',
            ['==', ['get', 'index'], nextStopIndex],
            10,
            7,
          ],
          'circle-color': [
            'case',
            ['==', ['get', 'index'], nextStopIndex],
            colors.nextStop,
            colors.portMarker,
          ],
          'circle-stroke-width': 2,
          'circle-stroke-color': '#ffffff',
        },
      });
      map.addLayer({
        id: 'stop-labels',
        type: 'symbol',
        source: 'stops',
        layout: {
          'text-field': ['get', 'name'],
          'text-size': 12,
          'text-offset': [0, 1.2],
          'text-anchor': 'top',
        },
        paint: {
          'text-color': darkMode ? '#ffffff' : colors.text,
          'text-halo-color': darkMode ? '#000000' : '#ffffff',
          'text-halo-width': 1,
        },
      });

      map.fitBounds(
        [
          [bounds[0], bounds[1]],
          [bounds[2], bounds[3]],
        ],
        { padding: 60, duration: 0 },
      );

      setMapReady(true);
    });

    return () => {
      map.remove();
      mapRef.current = null;
      setMapReady(false);
    };
  }, [styleUrl, darkMode]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    if (map.getSource('route')) {
      (map.getSource('route') as maplibregl.GeoJSONSource).setData(routeGeoJson);
    }
    if (map.getSource('stops')) {
      (map.getSource('stops') as maplibregl.GeoJSONSource).setData(stopsGeoJson);
    }

    if (map.getLayer('stop-circles')) {
      map.setPaintProperty('stop-circles', 'circle-radius', [
        'case',
        ['==', ['get', 'index'], nextStopIndex],
        10,
        7,
      ]);
      map.setPaintProperty('stop-circles', 'circle-color', [
        'case',
        ['==', ['get', 'index'], nextStopIndex],
        colors.nextStop,
        colors.portMarker,
      ]);
    }
  }, [routeGeoJson, stopsGeoJson, nextStopIndex, colors, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    if (position) {
      map.easeTo({
        center: [position.lng, position.lat],
        zoom: Math.max(map.getZoom(), 7),
        duration: 1000,
      });
    }
  }, [position, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !position) return;

    const markerId = 'current-position-marker';
    let marker = (map as maplibregl.Map & { _positionMarker?: maplibregl.Marker })._positionMarker;

    if (!marker) {
      const el = document.createElement('div');
      el.style.width = '22px';
      el.style.height = '22px';
      el.style.borderRadius = '11px';
      el.style.backgroundColor = colors.positionMarker;
      el.style.border = '3px solid white';
      el.style.boxShadow = '0 0 6px rgba(0,0,0,0.35)';

      marker = new maplibregl.Marker({ element: el }).setLngLat([position.lng, position.lat]).addTo(map);
      (map as maplibregl.Map & { _positionMarker?: maplibregl.Marker })._positionMarker = marker;
    } else {
      marker.setLngLat([position.lng, position.lat]);
    }
  }, [position, mapReady, colors.positionMarker]);

  if (!styleUrl) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const showOfflineBanner = styleUrl === WEB_OFFLINE_STYLE_URL || !hasOfflineTiles;

  return (
    <View style={styles.container}>
      <View style={styles.mapWrapper}>
        <div ref={mapContainerRef} style={webMapStyle} />
      </View>

      {showOfflineBanner ? (
        <View style={[styles.offlineBanner, { backgroundColor: colors.mapOverlay }]}>
          <Text style={[styles.offlineText, { color: colors.textSecondary }]}>
            {styleUrl === WEB_OFFLINE_STYLE_URL
              ? 'Offline — showing route overlays on nautical background.'
              : 'Web uses online map tiles. Route and GPS overlays work offline after page load.'}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const webMapStyle: CSSProperties = {
  width: '100%',
  height: '100%',
  minHeight: 400,
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 400,
  },
  mapWrapper: {
    flex: 1,
    minHeight: 400,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 400,
  },
  offlineBanner: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 12,
    padding: 10,
    borderRadius: 8,
  },
  offlineText: {
    fontSize: 12,
    textAlign: 'center',
  },
});
