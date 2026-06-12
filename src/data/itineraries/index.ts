import { CruiseItinerary } from '../../types/cruise';

import mediterranean from './mediterranean.json';
import norwayFjords from './norway-fjords.json';

export const BUILTIN_ITINERARIES: CruiseItinerary[] = [
  norwayFjords as CruiseItinerary,
  mediterranean as CruiseItinerary,
];

export function getItineraryById(id: string): CruiseItinerary | undefined {
  return BUILTIN_ITINERARIES.find((itinerary) => itinerary.id === id);
}
