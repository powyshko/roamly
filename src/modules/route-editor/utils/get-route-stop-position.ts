import { distance } from '@turf/distance';
import { lineString, point } from '@turf/helpers';
import nearestPointOnLine from '@turf/nearest-point-on-line';

import type { Coordinate, RoutePoint } from '@/shared/types';

export interface RouteStopPosition {
  segmentIndex: number;
  segmentProgress: number;
}

const MAX_DISTANCE_TO_ROUTE = 1000;

/**
 * Находит ближайший сегмент маршрута для остановки.
 *
 * @param coordinate - фактические координаты остановки.
 * @param routePoints - технические точки маршрута.
 * @returns Положение остановки относительно маршрута или null.
 */
export const getRouteStopPosition = (
  coordinate: Coordinate,
  routePoints: RoutePoint[],
): RouteStopPosition | null => {
  if (routePoints.length < 2) {
    return null;
  }

  const routeLine = lineString(routePoints.map(({ coordinate }) => coordinate));

  const stopPoint = point(coordinate);

  const nearestPoint = nearestPointOnLine(routeLine, stopPoint, {
    units: 'meters',
  });

  // Не привязываем остановки, расположенные слишком далеко от маршрута.
  if (nearestPoint.properties.dist > MAX_DISTANCE_TO_ROUTE) {
    return null;
  }

  const segmentIndex = nearestPoint.properties.index;

  const segmentStart = point(routePoints[segmentIndex].coordinate);
  const segmentEnd = point(routePoints[segmentIndex + 1].coordinate);

  const segmentLength = distance(segmentStart, segmentEnd, {
    units: 'meters',
  });

  const distanceFromSegmentStart = distance(segmentStart, nearestPoint, { units: 'meters' });

  const segmentProgress =
    segmentLength === 0 ? 0 : Math.min(1, Math.max(0, distanceFromSegmentStart / segmentLength));

  return {
    segmentIndex,
    segmentProgress,
  };
};
