export interface Coordinates {
  lat: number;
  lng: number;
}

export interface CruiseStop extends Coordinates {
  name: string;
  estimatedArrival?: string;
  estimatedDeparture?: string;
  description?: string;
}

export interface CruiseItinerary {
  id: string;
  tripName: string;
  description?: string;
  stops: CruiseStop[];
  routePath?: Coordinates[];
  region?: {
    name: string;
    bounds: {
      ne: Coordinates;
      sw: Coordinates;
    };
  };
}

export interface PositionUpdate {
  lat: number;
  lng: number;
  accuracy: number | null;
  heading: number | null;
  speed: number | null;
  timestamp: number;
}

export interface JourneyProgress {
  percentComplete: number;
  distanceTraveledNm: number;
  totalDistanceNm: number;
  nextStop: CruiseStop | null;
  nextStopIndex: number;
  completedStops: number;
  totalStops: number;
  distanceToNextStopNm: number | null;
}

export interface JourneyStats {
  distanceTraveledNm: number;
  totalDistanceNm: number;
  timeAtSeaMs: number;
  averageSpeedKnots: number;
  stopsVisited: number;
  startedAt: number | null;
}

export interface MapRegionConfig {
  id: string;
  name: string;
  bounds: {
    ne: Coordinates;
    sw: Coordinates;
  };
  mbtilesFileName: string;
  minZoom: number;
  maxZoom: number;
}

export interface AppSettings {
  darkMode: boolean;
  proximityAlertNm: number;
  notificationsEnabled: boolean;
}
