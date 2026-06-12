import { MAP_REGIONS } from '../data/mapRegions';
import { MapRegionConfig } from '../types/cruise';
import { WEB_OFFLINE_STYLE_URL, WEB_ONLINE_STYLE_URL } from '../utils/mapStyles';

export interface OfflineMapStatus {
  regionId: string;
  isInstalled: boolean;
  filePath: string | null;
  fileSizeBytes: number | null;
}

export async function getOfflineMapPath(_regionId: string): Promise<string | null> {
  return null;
}

export async function getOfflineMapStatus(region: MapRegionConfig): Promise<OfflineMapStatus> {
  return {
    regionId: region.id,
    isInstalled: false,
    filePath: null,
    fileSizeBytes: null,
  };
}

export async function getAllOfflineMapStatuses(): Promise<OfflineMapStatus[]> {
  return MAP_REGIONS.map((region) => ({
    regionId: region.id,
    isInstalled: false,
    filePath: null,
    fileSizeBytes: null,
  }));
}

export async function installBundledMap(_regionId: string): Promise<string | null> {
  return null;
}

export async function importMbtilesFromUri(_sourceUri: string, _regionId: string): Promise<string> {
  throw new Error('MBTiles import is only available in the mobile app.');
}

function isOnline(): boolean {
  return typeof navigator !== 'undefined' ? navigator.onLine : true;
}

export async function resolveMapStyle(
  _regionId: string | undefined,
  _darkMode: boolean,
): Promise<{ mapStyle: string; hasOfflineTiles: boolean }> {
  if (isOnline()) {
    return {
      mapStyle: WEB_ONLINE_STYLE_URL,
      hasOfflineTiles: true,
    };
  }

  return {
    mapStyle: WEB_OFFLINE_STYLE_URL,
    hasOfflineTiles: false,
  };
}
