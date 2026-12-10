export type Coordinate = [longitude: number, latitude: number];

export type RoutePoint = {
  uuid: string;
  coordinate: Coordinate;
};

export type MoveCoordinate = {
  lng: number;
  lat: number;
};

export const HistoryActionType = {
  AddPoint: 'ADD_POINT',
  DeletePoint: 'DELETE_POINT',
  MovePoint: 'MOVE_POINT',
} as const;

export interface Route {
  uuid: string;
  title: string;
  description: string;
  points: RoutePoint[];
  stops: RouteStop[];
  geometrySource: RouteGeometrySource;
  geometryStatus: RouteGeometryStatus;
  createdAt: string;
  updatedAt: string;
}

export enum RouteGeometrySource {
  Manual = 'manual',
  Routing = 'routing',
}

export enum RouteGeometryStatus {
  Draft = 'draft',
  Approved = 'approved',
}


export interface RouteStop {
  uuid: string;
  title: string;
  description: string;

  coordinate: Coordinate;

  order: number;

  routePosition: {
    segmentIndex: number;
    segmentProgress: number;
  } | null;

  createdAt: string;
  updatedAt: string;
}