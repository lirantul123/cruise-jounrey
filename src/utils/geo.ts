import { Coordinates, CruiseStop } from '../types/cruise';

const EARTH_RADIUS_NM = 3440.065;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function haversineDistanceNm(a: Coordinates, b: Coordinates): number {
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return 2 * EARTH_RADIUS_NM * Math.asin(Math.sqrt(h));
}

export function totalRouteDistanceNm(points: Coordinates[]): number {
  if (points.length < 2) return 0;

  return points.slice(1).reduce((total, point, index) => {
    return total + haversineDistanceNm(points[index], point);
  }, 0);
}

export function findNearestStopIndex(
  position: Coordinates,
  stops: CruiseStop[],
): number {
  if (stops.length === 0) return -1;

  let nearestIndex = 0;
  let nearestDistance = Infinity;

  stops.forEach((stop, index) => {
    const distance = haversineDistanceNm(position, stop);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearestIndex = index;
    }
  });

  return nearestIndex;
}

export function findNextStopIndex(
  position: Coordinates,
  stops: CruiseStop[],
  visitedThresholdNm = 5,
): number {
  for (let index = 0; index < stops.length; index += 1) {
    const distance = haversineDistanceNm(position, stops[index]);
    if (distance > visitedThresholdNm) {
      return index;
    }
  }
  return stops.length - 1;
}

export function calculateProgressAlongRoute(
  position: Coordinates,
  routePath: Coordinates[],
): number {
  if (routePath.length < 2) return 0;

  let closestSegmentIndex = 0;
  let closestDistance = Infinity;

  for (let index = 0; index < routePath.length - 1; index += 1) {
    const midpoint = {
      lat: (routePath[index].lat + routePath[index + 1].lat) / 2,
      lng: (routePath[index].lng + routePath[index + 1].lng) / 2,
    };
    const distance = haversineDistanceNm(position, midpoint);
    if (distance < closestDistance) {
      closestDistance = distance;
      closestSegmentIndex = index;
    }
  }

  const traveledDistance = routePath
    .slice(0, closestSegmentIndex + 1)
    .reduce((total, point, index, array) => {
      if (index === 0) return 0;
      return total + haversineDistanceNm(array[index - 1], point);
    }, 0);

  const totalDistance = totalRouteDistanceNm(routePath);
  if (totalDistance === 0) return 0;

  return Math.min(100, Math.max(0, (traveledDistance / totalDistance) * 100));
}

export function toGeoJsonLineString(points: Coordinates[]): {
  type: 'LineString';
  coordinates: [number, number][];
} {
  return {
    type: 'LineString',
    coordinates: points.map((point) => [point.lng, point.lat]),
  };
}

export function toGeoJsonPoint(point: Coordinates): {
  type: 'Point';
  coordinates: [number, number];
} {
  return {
    type: 'Point',
    coordinates: [point.lng, point.lat],
  };
}

export function toGeoJsonFeatureCollection(stops: CruiseStop[]): {
  type: 'FeatureCollection';
  features: Array<{
    type: 'Feature';
    id: number;
    properties: { name: string; index: number };
    geometry: ReturnType<typeof toGeoJsonPoint>;
  }>;
} {
  return {
    type: 'FeatureCollection',
    features: stops.map((stop, index) => ({
      type: 'Feature',
      id: index,
      properties: {
        name: stop.name,
        index,
      },
      geometry: toGeoJsonPoint(stop),
    })),
  };
}

export function knotsFromMetersPerSecond(speed: number | null): number {
  if (speed === null || speed < 0) return 0;
  return speed * 1.94384;
}

export function formatNm(distance: number): string {
  return `${distance.toFixed(1)} nm`;
}

export function formatDuration(ms: number): string {
  const hours = Math.floor(ms / 3_600_000);
  const minutes = Math.floor((ms % 3_600_000) / 60_000);
  if (hours === 0) return `${minutes}m`;
  return `${hours}h ${minutes}m`;
}
