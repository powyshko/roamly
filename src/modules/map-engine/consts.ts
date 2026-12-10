import type { StyleSpecification } from 'maplibre-gl';

export const mapStyle: StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors',
    },
  },
  layers: [
    {
      id: 'osm',
      type: 'raster',
      source: 'osm',
    },
  ],
};

export const layout = {
  'line-join': 'round',
  'line-cap': 'round',
} as const;

export const paint = {
  'line-color': '#8B7767',
  'line-width': 3,
  'line-opacity': 0.9,
};

export const paintHitLayer = {
  'line-color': '#000000',
  'line-width': 20,
  'line-opacity': 0,
};

export const LAYER_ID = 'draft-route-line';

export const ROUTE_HIT_LAYER_ID = 'draft-route-hit-area';

export const HOVERED_SEGMENT_LAYER_ID = 'hovered-route-segment-layer';

export const hoveredSegmentLayout = {
  'line-cap': 'round',
  'line-join': 'round',
} as const;;

export const hoveredSegmentPaint = {
  'line-color': '#c77b5b',
  'line-width': 10,
  'line-opacity': 0.4,
};
