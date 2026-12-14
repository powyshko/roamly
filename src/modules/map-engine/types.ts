import type { Coordinate, RoutePoint, RouteStop } from '@/shared/types';

export type Emit = {
  undo: [];
  redo: [];
  saveRoute: [];
  back: [];
  mapClick: [value: Coordinate];
  pointMove: [uuid: string, coordinate: Coordinate];
  lineClick: [value: Coordinate];
  markerClick: [uuid: string];
  deletePoint: [uuid: string];
  pointDragStart: [uuid: string];
  pointDragEnd: [uuid: string];
  addStop: [value: Coordinate];
  stopClick: [uuid: string];
};

export type Props = {
  undoDisabled?: boolean;
  redoDisabled?: boolean;
  points: RoutePoint[];
  stops: RouteStop[];
  selectedPoint?: RoutePoint;
  isAddingStop?: boolean;
  selectedStop?: RouteStop | null;
};
