<script lang="ts" setup>
import { computed, ref } from 'vue';
import {
  MglMap,
  MglNavigationControl,
  type MglEvent,
  MglGeoJsonSource,
  MglLineLayer,
  MglCircleLayer,
} from '@indoorequal/vue-maplibre-gl';
import {
  mapStyle,
  ROUTE_SOURCE_ID,
  HOVERED_SEGMENT_SOURCE_ID,
  HOVERED_POINT_SOURCE_ID,
  ROUTE_LAYER_ID,
  ROUTE_HIT_LAYER_ID,
  HOVERED_SEGMENT_LAYER_ID,
  HOVERED_POINT_LAYER_ID,
  routeLayout,
  routePaint,
  routeHitPaint,
  hoveredSegmentLayout,
  hoveredSegmentPaint,
  hoveredPointPaint,
} from '@/modules/map-engine/consts';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { Emit, Props } from '@/modules/map-engine/types';
import type { Coordinate } from '@/shared/types';
import RoutePointMarker from '@/components/RoutePointMarker.vue';
import RouteStopMarker from '@/components/RouteStopMarker.vue';
import { NButton } from 'naive-ui';
import { TrashOutline } from '@vicons/ionicons5';
import MapActions from './parts/map-actions.vue';
import { point } from '@turf/helpers';

const {
  points,
  stops,
  selectedPoint = undefined,
  undoDisabled = false,
  redoDisabled = false,
  isAddingStop = false,
  selectedStop = null,
} = defineProps<Props>();
const emit = defineEmits<Emit>();

const center = ref<[number, number]>([109.1967, 12.2388]);
const zoom = ref(12);
const hoveredSegment = ref<[Coordinate, Coordinate] | null>(null);
const hoveredPointCoordinate = ref<Coordinate | null>(null);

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

const hoveredPointGeoJson = computed(() => {
  if (!hoveredPointCoordinate.value) {
    return null;
  }

  return point(hoveredPointCoordinate.value);
});

/**
 * Определяет сегмент маршрута, на который наведён курсор,
 * и вычисляет ближайшую точку на этом сегменте.
 *
 * 1. Проверяем попадание курсора в невидимую область захвата линии.
 * 2. Перебираем все сегменты маршрута.
 * 3. Находим ближайший к курсору сегмент.
 * 4. Вычисляем точку проекции курсора на найденный сегмент.
 * 5. Если расстояние не превышает 10 px, сохраняем сегмент
 *    и координаты предварительной точки.
 */
const onMapMove = (data: MglEvent<'mousemove'>) => {
  if (isAddingStop) {
    hoveredSegment.value = null;
    hoveredPointCoordinate.value = null;
    return;
  }

  const event = data.event;
  const map = event.target;

  // Проверяем, находится ли курсор над невидимым hit-layer линии.
  const hasLine =
    !!map.getLayer(ROUTE_HIT_LAYER_ID) &&
    map.queryRenderedFeatures(event.point, {
      layers: [ROUTE_HIT_LAYER_ID],
    }).length > 0;

  // Если курсор вне линии или маршрут содержит меньше двух точек,
  // сбрасываем состояние наведения.
  if (!hasLine || points.length < 2) {
    hoveredSegment.value = null;
    hoveredPointCoordinate.value = null;
    return;
  }

  let nearestSegment: [Coordinate, Coordinate] | null = null;
  let nearestPoint: Coordinate | null = null;
  let minDistance = Infinity;

  // Перебираем последовательные пары точек маршрута.
  for (let i = 0; i < points.length - 1; i++) {
    // Преобразуем географические координаты в экранные пиксели.
    const start = map.project(points[i].coordinate);
    const end = map.project(points[i + 1].coordinate);

    const dx = end.x - start.x;
    const dy = end.y - start.y;

    // Находим проекцию курсора на сегмент.
    // Коэффициент t ограничиваем диапазоном [0, 1],
    // чтобы ближайшая точка оставалась внутри сегмента.
    const t =
      dx === 0 && dy === 0
        ? 0
        : Math.max(
          0,
          Math.min(
            1,
            ((event.point.x - start.x) * dx +
              (event.point.y - start.y) * dy) /
            (dx * dx + dy * dy),
          ),
        );

    // Экранные координаты ближайшей точки на сегменте.
    const nearestX = start.x + t * dx;
    const nearestY = start.y + t * dy;

    // Расстояние от курсора до ближайшей точки в пикселях.
    const distance = Math.hypot(
      event.point.x - nearestX,
      event.point.y - nearestY,
    );

    // Если нашли более близкий сегмент, сохраняем его
    // и преобразуем ближайшую точку обратно в географические координаты.
    if (distance < minDistance) {
      minDistance = distance;

      nearestSegment = [
        points[i].coordinate,
        points[i + 1].coordinate,
      ];

      const unprojectedPoint = map.unproject([nearestX, nearestY]);

      nearestPoint = [
        unprojectedPoint.lng,
        unprojectedPoint.lat,
      ];
    }
  }

  // Проверяем, не находится ли предварительная точка слишком близко
  // к одной из существующих вершин маршрута.
  const isNearExistingPoint = nearestPoint
    ? points.some((point) => {
      const existingPoint = map.project(point.coordinate);
      const previewPoint = map.project(nearestPoint);

      return (
        Math.hypot(
          previewPoint.x - existingPoint.x,
          previewPoint.y - existingPoint.y,
        ) < 15
      );
    })
    : false;

  // Порог чувствительности наведения — 10 пикселей.
  if (minDistance <= 10 &&
    nearestSegment &&
    nearestPoint &&
    !isNearExistingPoint) {
    hoveredSegment.value = nearestSegment;
    hoveredPointCoordinate.value = nearestPoint;
  } else {
    hoveredSegment.value = null;
    hoveredPointCoordinate.value = null;
  }
};

const onMapClick = (data: MglEvent<'click'>) => {
  const event = data.event;
  const map = event.target;
  const coordinate: Coordinate = [event.lngLat.lng, event.lngLat.lat];

  if (isAddingStop) {
    emit('addStop', coordinate);
    emit('markerClick', '');
    return;
  }

  const clickedLine =
    !!map.getLayer(ROUTE_HIT_LAYER_ID) &&
    map.queryRenderedFeatures(event.point, {
      layers: [ROUTE_HIT_LAYER_ID],
    }).length > 0;

  if (clickedLine) {
    emit('markerClick', '');
    emit('lineClick', hoveredPointCoordinate.value ?? coordinate);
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

      <RouteStopMarker
        v-for="stop in stops"
        :key="stop.uuid"
        :stop="stop"
        :selected="stop.uuid === selectedStop?.uuid"
        @stop-click="emit('stopClick', $event)"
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

      <MglPopup
        v-if="selectedStop"
        :coordinates="selectedStop.coordinate"
        :close-button="false"
        :close-on-click="false"
        anchor="bottom"
        @close="emit('stopClick', '')"
      >
        <div class="route-stop-popup">
          <div class="route-stop-popup__title">
            {{ selectedStop.title || 'Новая остановка' }}
          </div>

          <div class="route-stop-popup__description">
            {{ selectedStop.description || 'Описание пока не добавлено' }}
          </div>
        </div>
      </MglPopup>

      <MglGeoJsonSource
        v-if="points.length >= 2"
        :source-id="ROUTE_SOURCE_ID"
        :data="routeGeoJson"
      >
        <MglLineLayer
          :layer-id="ROUTE_LAYER_ID"
          :layout="routeLayout"
          :paint="routePaint"
        />

        <MglLineLayer
          :layer-id="ROUTE_HIT_LAYER_ID"
          :layout="routeLayout"
          :paint="routeHitPaint"
        />
      </MglGeoJsonSource>

      <MglGeoJsonSource
        v-if="hoveredSegmentGeoJson"
        :source-id="HOVERED_SEGMENT_SOURCE_ID"
        :data="hoveredSegmentGeoJson"
      >
        <MglLineLayer
          :layer-id="HOVERED_SEGMENT_LAYER_ID"
          :layout="hoveredSegmentLayout"
          :paint="hoveredSegmentPaint"
        />
      </MglGeoJsonSource>

      <MglGeoJsonSource
        v-if="hoveredPointGeoJson"
        :source-id="HOVERED_POINT_SOURCE_ID"
        :data="hoveredPointGeoJson"
      >
        <MglCircleLayer
          :layer-id="HOVERED_POINT_LAYER_ID"
          :paint="hoveredPointPaint"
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

.route-marker-preview {
  width: 12px;
  height: 12px;
  border: 2px solid var(--color-terracotta-50);
  border-radius: 50%;
  background: var(--color-terracotta-500);
  opacity: 0.7;
  pointer-events: none;
  box-shadow: 0 0 0 4px var(--color-terracotta-500-alpha-25);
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

.route-stop-popup {
  min-width: 160px;
  max-width: 240px;
  padding: 4px;
}

.route-stop-popup__title {
  margin-bottom: 4px;
  color: var(--color-text-primary);
  font-size: 14px;
  font-weight: 600;
}

.route-stop-popup__description {
  color: var(--color-text-secondary);
  font-size: 12px;
  line-height: 1.4;
}
</style>
