<script lang="ts" setup>
import { computed, ref } from 'vue';
import {
  MglMap,
  MglNavigationControl,
  type MglEvent,
  MglGeoJsonSource,
  MglLineLayer,
} from '@indoorequal/vue-maplibre-gl';
import { mapStyle, layout, paint, paintHitLayer, LAYER_ID, ROUTE_HIT_LAYER_ID, HOVERED_SEGMENT_LAYER_ID, hoveredSegmentPaint, hoveredSegmentLayout } from '@/modules/map-engine/consts';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { Emit, Props } from '@/modules/map-engine/types';
import type { Coordinate } from '@/shared/types';
import RoutePointMarker from '@/components/RoutePointMarker.vue';
import { NButton } from 'naive-ui';
import { TrashOutline } from '@vicons/ionicons5';
import MapActions from './parts/map-actions.vue';

const {
  points,
  selectedPoint = undefined,
  undoDisabled = false,
  redoDisabled = false,
} = defineProps<Props>();
const emit = defineEmits<Emit>();

const center = ref<[number, number]>([109.1967, 12.2388]);
const zoom = ref(12);
const hoveredSegment = ref<[Coordinate, Coordinate] | null>(null);

const coordinates = computed(() => points.map((point) => point.coordinate));

const routeGeoJson = computed(() => ({
  type: 'Feature' as const,
  properties: {},
  geometry: {
    type: 'LineString' as const,
    coordinates: coordinates.value,
  },
}));

const hoveredSegmentGeoJson = computed(() => {
  if (!hoveredSegment.value) return null;

  return {
    type: 'Feature' as const,
    properties: {},
    geometry: {
      type: 'LineString' as const,
      coordinates: hoveredSegment.value,
    },
  };
});

/**
 * Вычисляет минимальное расстояние от курсора до отрезка в пикселях.
 *
 * Координаты сегмента предварительно проецируются на экран.
 * Благодаря этому можно определить, насколько близко курсор находится
 * к линии маршрута, независимо от её визуальной толщины.
 */
const getDistanceToSegment = (
  point: { x: number; y: number },
  start: { x: number; y: number },
  end: { x: number; y: number },
) => {
  const dx = end.x - start.x;
  const dy = end.y - start.y;

  // Если начало и конец совпадают, расстояние считаем непосредственно
  // от курсора до единственной точки.
  if (dx === 0 && dy === 0) {
    return Math.hypot(point.x - start.x, point.y - start.y);
  }

  // Находим проекцию курсора на прямую, проходящую через сегмент.
  // Ограничиваем коэффициент диапазоном [0, 1],
  // чтобы ближайшая точка не выходила за границы самого сегмента.
  const t = Math.max(
    0,
    Math.min(
      1,
      ((point.x - start.x) * dx + (point.y - start.y) * dy) /
      (dx * dx + dy * dy),
    ),
  );

  // Получаем координаты ближайшей точки на сегменте.
  const nearestX = start.x + t * dx;
  const nearestY = start.y + t * dy;

  // Возвращаем расстояние от курсора до ближайшей точки в пикселях.
  return Math.hypot(point.x - nearestX, point.y - nearestY);
};

/**
 * Определяет сегмент маршрута, на который наведён курсор.
 *
 * 1. Проверяем попадание курсора в невидимую область захвата линии.
 * 2. Перебираем все сегменты маршрута.
 * 3. Находим сегмент с минимальным расстоянием до курсора.
 * 4. Если расстояние не превышает 10 px, считаем сегмент наведённым.
 *
 * В результате hoveredSegment содержит координаты начала и конца
 * найденного сегмента либо null, если курсор находится вне линии.
 */
const onMapMove = (data: MglEvent<'mousemove'>) => {
  const event = data.event;
  const map = event.target;

  // Проверяем, находится ли курсор над невидимым hit-layer линии.
  const hasLine =
    !!map.getLayer(ROUTE_HIT_LAYER_ID) &&
    map.queryRenderedFeatures(event.point, {
      layers: [ROUTE_HIT_LAYER_ID],
    }).length > 0;

  // Если курсор вне линии или маршрут содержит меньше двух точек,
  // сбрасываем текущий наведённый сегмент.
  if (!hasLine || points.length < 2) {
    hoveredSegment.value = null;
    return;
  }

  let nearestSegment: [Coordinate, Coordinate] | null = null;
  let minDistance = Infinity;

  // Перебираем последовательные пары точек маршрута.
  // Каждая пара образует отдельный сегмент линии.
  for (let i = 0; i < points.length - 1; i++) {
    // Преобразуем географические координаты в экранные пиксели.
    const start = map.project(points[i].coordinate);
    const end = map.project(points[i + 1].coordinate);

    // Вычисляем расстояние от курсора до текущего сегмента.
    const distance = getDistanceToSegment(event.point, start, end);

    // Сохраняем сегмент, который находится ближе всего к курсору.
    if (distance < minDistance) {
      minDistance = distance;
      nearestSegment = [
        points[i].coordinate,
        points[i + 1].coordinate,
      ];
    }
  }

  // Порог чувствительности наведения — 10 пикселей.
  // Если ближайший сегмент дальше этого расстояния,
  // считаем, что курсор не наведён на линию.
  hoveredSegment.value = minDistance <= 10 ? nearestSegment : null;
};

const onMapClick = (data: MglEvent<'click'>) => {
  const event = data.event;
  const map = event.target;
  const coordinate: Coordinate = [event.lngLat.lng, event.lngLat.lat];

  const clickedLine =
    !!map.getLayer(ROUTE_HIT_LAYER_ID) &&
    map.queryRenderedFeatures(event.point, {
      layers: [ROUTE_HIT_LAYER_ID],
    }).length > 0;

  if (clickedLine) {
    emit('markerClick', '');
    emit('lineClick', coordinate);
    return;
  }

  emit('markerClick', '');
  emit('mapClick', coordinate);
};

const onMovePoint = (uuidPoint: string, coordinate: Coordinate) => {
  emit('pointMove', uuidPoint, coordinate);
};

const onClickTargetMarker = (uuid: string) => {
  emit('markerClick', uuid);
};

const onDeletePoint = () => {
  if (!selectedPoint) return;

  emit('deletePoint', selectedPoint.uuid);
};

const onDragStartPoint = (uuid: string) => {
  emit('pointDragStart', uuid);
};

const onDragEndPoint = (uuid: string) => {
  emit('pointDragEnd', uuid);
};
</script>

<template>
  <div class="map-view">
    <MapActions
      class="map-view-actions"
      :redo-disabled="redoDisabled"
      :undo-disabled="undoDisabled"
      @redo="emit('redo')"
      @undo="emit('undo')"
      @save-route="emit('saveRoute')"
      @back="emit('back')"
    />

    <MglMap
      :map-style="mapStyle"
      :center="center"
      :zoom="zoom"
      @map:click="onMapClick"
      @map:mousemove="onMapMove"
    >
      <MglNavigationControl position="top-right" />

      <RoutePointMarker
        v-for="point in points"
        :key="point.uuid"
        :point="point"
        :selected="point.uuid === selectedPoint?.uuid"
        @point-click="onClickTargetMarker"
        @point-move="onMovePoint"
        @point-drag-start="onDragStartPoint"
        @point-drag-end="onDragEndPoint"
      />

      <MglPopup
        v-if="selectedPoint"
        :coordinates="selectedPoint.coordinate"
        :close-button="false"
      >
        <NButton
          type="error"
          quaternary
          circle
          size="tiny"
          aria-label="Удалить точку маршрута"
          title="Удалить точку"
          @click.stop="onDeletePoint"
        >
          <template #icon>
            <TrashOutline :size="12" />
          </template>
        </NButton>
      </MglPopup>

      <MglGeoJsonSource
        v-if="points.length >= 2"
        source-id="draft-route"
        :data="routeGeoJson"
      >
        <MglLineLayer
          :layer-id="LAYER_ID"
          :layout="layout"
          :paint="paint"
        />

        <MglLineLayer
          :layer-id="ROUTE_HIT_LAYER_ID"
          :layout="layout"
          :paint="paintHitLayer"
        />
      </MglGeoJsonSource>

      <MglGeoJsonSource
        v-if="hoveredSegmentGeoJson"
        source-id="hovered-route-segment"
        :data="hoveredSegmentGeoJson"
      >
        <MglLineLayer
          :layer-id="HOVERED_SEGMENT_LAYER_ID"
          :layout="hoveredSegmentLayout"
          :paint="hoveredSegmentPaint"
        />
      </MglGeoJsonSource>
    </MglMap>
  </div>
</template>

<style scoped>
.map-view {
  position: relative;
  width: 100%;
  height: 100vh;
  min-height: 400px;
}

.map-view-actions {
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 2;
}

:deep(.maplibregl-popup-content) {
  padding: 6px;
  border-radius: 8px;
  background: var(--color-sand-50);
  box-shadow: 0 2px 8px var(--color-sage-900-alpha-20);
}

:deep(.maplibregl-popup-tip) {
  border-top-color: var(--color-sand-50);
}
</style>
