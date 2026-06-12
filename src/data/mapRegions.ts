import { MapRegionConfig } from '../types/cruise';

export const MAP_REGIONS: MapRegionConfig[] = [
  {
    id: 'norwegian-coast',
    name: 'Norwegian Coast',
    bounds: {
      ne: { lat: 71.0, lng: 25.0 },
      sw: { lat: 49.0, lng: -5.0 },
    },
    mbtilesFileName: 'norwegian-coast.mbtiles',
    minZoom: 4,
    maxZoom: 12,
  },
  {
    id: 'western-mediterranean',
    name: 'Western Mediterranean',
    bounds: {
      ne: { lat: 44.5, lng: 15.5 },
      sw: { lat: 37.0, lng: 1.5 },
    },
    mbtilesFileName: 'western-mediterranean.mbtiles',
    minZoom: 4,
    maxZoom: 12,
  },
];

export function getMapRegionForItinerary(itineraryId: string): MapRegionConfig | undefined {
  if (itineraryId === 'norway-fjords') {
    return MAP_REGIONS.find((region) => region.id === 'norwegian-coast');
  }
  if (itineraryId === 'mediterranean') {
    return MAP_REGIONS.find((region) => region.id === 'western-mediterranean');
  }
  return undefined;
}
