#!/usr/bin/env bash
# Generate offline MBTiles for a cruise region using tilemaker (https://github.com/systemed/tilemaker)
#
# Prerequisites:
#   brew install tilemaker
#   Download OSM PBF extract for your region from https://download.geofabrik.de/
#
# Usage:
#   ./scripts/generate-mbtiles.sh europe/norway-latest.osm.pbf norwegian-coast.mbtiles

set -euo pipefail

INPUT_PBF="${1:?Usage: $0 <input.osm.pbf> <output.mbtiles>}"
OUTPUT="${2:?Usage: $0 <input.osm.pbf> <output.mbtiles>}"

tilemaker \
  --input "$INPUT_PBF" \
  --output "$OUTPUT" \
  --process resources/process-openmaptiles.lua \
  --config resources/config-openmaptiles.json \
  --minzoom 4 \
  --maxzoom 12

echo "Created $OUTPUT — copy to assets/maps/ or import via the Maps tab in the app."
