import { Asset } from 'expo-asset';
import {
  copyAsync,
  documentDirectory,
  getInfoAsync,
  makeDirectoryAsync,
} from 'expo-file-system/legacy';

import type { StyleSpecification } from '@maplibre/maplibre-gl-style-spec';

import { MAP_REGIONS } from '../data/mapRegions';
import { MapRegionConfig } from '../types/cruise';
import { buildOfflineStyle, NATIVE_ONLINE_STYLE_URL } from '../utils/mapStyles';

export type MapStyleResult = {
  mapStyle: string | StyleSpecification;
  hasOfflineTiles: boolean;
};

const MAPS_DIR = `${documentDirectory}maps/`;

export interface OfflineMapStatus {
  regionId: string;
  isInstalled: boolean;
  filePath: string | null;
  fileSizeBytes: number | null;
}

async function ensureMapsDirectory(): Promise<void> {
  const info = await getInfoAsync(MAPS_DIR);
  if (!info.exists) {
    await makeDirectoryAsync(MAPS_DIR, { intermediates: true });
  }
}

export async function getOfflineMapPath(regionId: string): Promise<string | null> {
  const region = MAP_REGIONS.find((item) => item.id === regionId);
  if (!region) return null;

  const filePath = `${MAPS_DIR}${region.mbtilesFileName}`;
  const info = await getInfoAsync(filePath);
  return info.exists ? filePath : null;
}

export async function getOfflineMapStatus(region: MapRegionConfig): Promise<OfflineMapStatus> {
  await ensureMapsDirectory();
  const filePath = `${MAPS_DIR}${region.mbtilesFileName}`;
  const info = await getInfoAsync(filePath);

  return {
    regionId: region.id,
    isInstalled: info.exists,
    filePath: info.exists ? filePath : null,
    fileSizeBytes: info.exists && 'size' in info ? info.size ?? null : null,
  };
}

export async function getAllOfflineMapStatuses(): Promise<OfflineMapStatus[]> {
  return Promise.all(MAP_REGIONS.map((region) => getOfflineMapStatus(region)));
}

export async function installBundledMap(regionId: string): Promise<string | null> {
  const region = MAP_REGIONS.find((item) => item.id === regionId);
  if (!region) return null;

  await ensureMapsDirectory();
  const destPath = `${MAPS_DIR}${region.mbtilesFileName}`;

  const existing = await getInfoAsync(destPath);
  if (existing.exists) return destPath;

  try {
    const assetModule = getBundledAssetModule(regionId);
    if (!assetModule) return null;

    const asset = Asset.fromModule(assetModule);
    await asset.downloadAsync();

    if (asset.localUri) {
      await copyAsync({ from: asset.localUri, to: destPath });
      return destPath;
    }
  } catch {
    return null;
  }

  return null;
}

function getBundledAssetModule(regionId: string): number | null {
  switch (regionId) {
    case 'norwegian-coast':
      try {
        return require('../../assets/maps/norwegian-coast.mbtiles');
      } catch {
        return null;
      }
    case 'western-mediterranean':
      try {
        return require('../../assets/maps/western-mediterranean.mbtiles');
      } catch {
        return null;
      }
    default:
      return null;
  }
}

export async function importMbtilesFromUri(sourceUri: string, regionId: string): Promise<string> {
  const region = MAP_REGIONS.find((item) => item.id === regionId);
  if (!region) {
    throw new Error(`Unknown map region: ${regionId}`);
  }

  await ensureMapsDirectory();
  const destPath = `${MAPS_DIR}${region.mbtilesFileName}`;
  await copyAsync({ from: sourceUri, to: destPath });
  return destPath;
}

export async function resolveMapStyle(
  regionId: string | undefined,
  darkMode: boolean,
): Promise<MapStyleResult> {
  if (regionId) {
    const mbtilesPath = await getOfflineMapPath(regionId);
    if (mbtilesPath) {
      return {
        mapStyle: buildOfflineStyle(mbtilesPath, darkMode),
        hasOfflineTiles: true,
      };
    }

    const installed = await installBundledMap(regionId);
    if (installed) {
      return {
        mapStyle: buildOfflineStyle(installed, darkMode),
        hasOfflineTiles: true,
      };
    }
  }

  // Native MapLibre cannot load data: URLs — pass an HTTPS URL or inline style object.
  return {
    mapStyle: NATIVE_ONLINE_STYLE_URL,
    hasOfflineTiles: false,
  };
}
