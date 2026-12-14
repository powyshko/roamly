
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

export const ROUTE_SOURCE_ID = 'draft-route';
export const HOVERED_SEGMENT_SOURCE_ID = 'hovered-route-segment';
export const HOVERED_POINT_SOURCE_ID = 'hovered-route-point';

export const ROUTE_LAYER_ID = 'draft-route-line';
export const ROUTE_HIT_LAYER_ID = 'draft-route-hit-area';
export const HOVERED_SEGMENT_LAYER_ID = 'hovered-route-segment-layer';
export const HOVERED_POINT_LAYER_ID = 'hovered-route-point-layer';

export const routeLayout = {
  'line-join': 'round',
  'line-cap': 'round',
} as const;

export const routePaint = {
  'line-color': '#8B7767',
  'line-width': 3,
  'line-opacity': 0.9,
};

export const routeHitPaint = {
  'line-color': '#000000',
  'line-width': 20,
  'line-opacity': 0,
};

export const hoveredSegmentLayout = {
  'line-cap': 'round',
  'line-join': 'round',
} as const;

export const hoveredSegmentPaint = {
  'line-color': '#c77b5b',
  'line-width': 10,
  'line-opacity': 0.4,
};

export const hoveredPointPaint = {
  'circle-radius': 5,
  'circle-color': '#c77b5b',
  'circle-stroke-width': 2,
  'circle-stroke-color': '#ffffff',
};
