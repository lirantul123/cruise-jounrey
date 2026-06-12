import type { StyleSpecification } from '@maplibre/maplibre-gl-style-spec';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import {
  Camera,
  type CameraRef,
  GeoJSONSource,
  Layer,
  Map,
  Marker,
} from '@maplibre/maplibre-react-native';

import { buildRoutePath, getMapBounds } from '../services/journeyService';
import { resolveMapStyle } from '../services/mapTileService';
import { useTheme } from '../theme/ThemeContext';
import { CruiseItinerary, PositionUpdate } from '../types/cruise';
import { toGeoJsonFeatureCollection, toGeoJsonLineString } from '../utils/geo';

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
  const cameraRef = useRef<CameraRef>(null);
  const [mapStyle, setMapStyle] = useState<string | StyleSpecification | null>(null);
  const [hasOfflineTiles, setHasOfflineTiles] = useState(false);
  const [mapReady, setMapReady] = useState(false);

  const routePath = useMemo(() => buildRoutePath(itinerary), [itinerary]);
  const routeGeoJson = useMemo(() => toGeoJsonLineString(routePath), [routePath]);
  const stopsGeoJson = useMemo(
    () => toGeoJsonFeatureCollection(itinerary.stops),
    [itinerary.stops],
  );

  const bounds = useMemo(() => getMapBounds(itinerary), [itinerary]);

  useEffect(() => {
    resolveMapStyle(mapRegionId, darkMode).then(({ mapStyle: style, hasOfflineTiles: offline }) => {
      setMapStyle(style);
      setHasOfflineTiles(offline);
    });
  }, [mapRegionId, darkMode]);

  useEffect(() => {
    if (!mapReady || !cameraRef.current) return;

    if (position) {
      cameraRef.current.easeTo({
        center: [position.lng, position.lat],
        zoom: 8,
        duration: 1000,
      });
    } else {
      cameraRef.current.fitBounds(bounds, { padding: { top: 60, bottom: 60, left: 60, right: 60 }, duration: 1000 });
    }
  }, [position, bounds, mapReady]);

  if (!mapStyle) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Map
        style={styles.map}
        mapStyle={mapStyle}
        logo={false}
        attribution={false}
        onDidFinishLoadingMap={() => setMapReady(true)}
      >
        <Camera ref={cameraRef} />

        <GeoJSONSource id="route" data={routeGeoJson}>
          <Layer
            type="line"
            id="route-line"
            paint={{
              'line-color': colors.routeLine,
              'line-width': 3,
              'line-opacity': 0.8,
            }}
            layout={{
              'line-cap': 'round',
              'line-join': 'round',
            }}
          />
        </GeoJSONSource>

        <GeoJSONSource id="stops" data={stopsGeoJson}>
          <Layer
            type="circle"
            id="stop-circles"
            paint={{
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
            }}
          />
          <Layer
            type="symbol"
            id="stop-labels"
            layout={{
              'text-field': ['get', 'name'],
              'text-size': 12,
              'text-offset': [0, 1.5],
              'text-anchor': 'top',
            }}
            paint={{
              'text-color': darkMode ? '#ffffff' : colors.text,
              'text-halo-color': darkMode ? '#000000' : '#ffffff',
              'text-halo-width': 1,
            }}
          />
        </GeoJSONSource>

        {position ? (
          <Marker id="current-position" lngLat={[position.lng, position.lat]} anchor="center">
            <View style={[styles.positionMarker, { backgroundColor: colors.positionMarker }]}>
              <View style={styles.positionInner} />
            </View>
          </Marker>
        ) : null}
      </Map>

      {!hasOfflineTiles ? (
        <View style={[styles.offlineBanner, { backgroundColor: colors.mapOverlay }]}>
          <Text style={[styles.offlineText, { color: colors.textSecondary }]}>
            No offline tiles installed — route overlays active. Add MBTiles in Maps tab.
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  positionMarker: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 3,
    borderColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  positionInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ffffff',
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
