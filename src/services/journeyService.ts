import {
  calculateProgressAlongRoute,
  findNextStopIndex,
  haversineDistanceNm,
  totalRouteDistanceNm,
} from '../utils/geo';
import {
  CruiseItinerary,
  JourneyProgress,
  JourneyStats,
  PositionUpdate,
} from '../types/cruise';

export function buildRoutePath(itinerary: CruiseItinerary) {
  if (itinerary.routePath && itinerary.routePath.length >= 2) {
    return itinerary.routePath;
  }
  return itinerary.stops;
}

export function calculateJourneyProgress(
  itinerary: CruiseItinerary,
  position: PositionUpdate | null,
): JourneyProgress {
  const routePath = buildRoutePath(itinerary);
  const totalDistanceNm = totalRouteDistanceNm(routePath);
  const totalStops = itinerary.stops.length;

  if (!position) {
    return {
      percentComplete: 0,
      distanceTraveledNm: 0,
      totalDistanceNm,
      nextStop: itinerary.stops[0] ?? null,
      nextStopIndex: 0,
      completedStops: 0,
      totalStops,
      distanceToNextStopNm: itinerary.stops[0]
        ? haversineDistanceNm(itinerary.stops[0], itinerary.stops[0])
        : null,
    };
  }

  const nextStopIndex = findNextStopIndex(position, itinerary.stops);
  const nextStop = itinerary.stops[nextStopIndex] ?? null;
  const percentComplete = calculateProgressAlongRoute(position, routePath);
  const distanceTraveledNm = (percentComplete / 100) * totalDistanceNm;

  return {
    percentComplete,
    distanceTraveledNm,
    totalDistanceNm,
    nextStop,
    nextStopIndex,
    completedStops: nextStopIndex,
    totalStops,
    distanceToNextStopNm: nextStop
      ? haversineDistanceNm(position, nextStop)
      : null,
  };
}

export function calculateJourneyStats(
  itinerary: CruiseItinerary,
  positionHistory: Array<{ lat: number; lng: number; speed: number | null; recordedAt: number }>,
  startedAt: number | null,
): JourneyStats {
  const routePath = buildRoutePath(itinerary);
  const totalDistanceNm = totalRouteDistanceNm(routePath);

  let distanceTraveledNm = 0;
  for (let index = 1; index < positionHistory.length; index += 1) {
    distanceTraveledNm += haversineDistanceNm(
      positionHistory[index - 1],
      positionHistory[index],
    );
  }

  const speeds = positionHistory
    .map((point) => point.speed)
    .filter((speed): speed is number => speed !== null && speed >= 0);

  const averageSpeedKnots =
    speeds.length > 0
      ? (speeds.reduce((sum, speed) => sum + speed, 0) / speeds.length) * 1.94384
      : 0;

  const timeAtSeaMs =
    startedAt && positionHistory.length > 0
      ? positionHistory[positionHistory.length - 1].recordedAt - startedAt
      : 0;

  const progress = positionHistory.length > 0
    ? calculateJourneyProgress(itinerary, {
        ...positionHistory[positionHistory.length - 1],
        accuracy: null,
        heading: null,
        timestamp: positionHistory[positionHistory.length - 1].recordedAt,
      })
    : null;

  return {
    distanceTraveledNm,
    totalDistanceNm,
    timeAtSeaMs: Math.max(0, timeAtSeaMs),
    averageSpeedKnots,
    stopsVisited: progress?.completedStops ?? 0,
    startedAt,
  };
}

export function getMapBounds(itinerary: CruiseItinerary): [number, number, number, number] {
  if (itinerary.region?.bounds) {
    const { ne, sw } = itinerary.region.bounds;
    return [sw.lng, sw.lat, ne.lng, ne.lat];
  }

  const lats = itinerary.stops.map((stop) => stop.lat);
  const lngs = itinerary.stops.map((stop) => stop.lng);
  const padding = 1.5;

  return [
    Math.min(...lngs) - padding,
    Math.min(...lats) - padding,
    Math.max(...lngs) + padding,
    Math.max(...lats) + padding,
  ];
}
