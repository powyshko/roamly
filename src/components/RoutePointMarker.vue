<script lang="ts" setup>
import { MglMarker } from '@indoorequal/vue-maplibre-gl';
import type { Coordinate, MoveCoordinate, RoutePoint } from '@/shared/types';

type Props = {
  point: RoutePoint;
  selected: boolean;
};

type Emit = {
  pointClick: [uuid: string];
  pointMove: [uuid: string, coordinate: Coordinate];
  pointDragStart: [uuid: string];
  pointDragEnd: [uuid: string];
};

const props = defineProps<Props>();
const emit = defineEmits<Emit>();

const onMove = (data: MoveCoordinate) => {
  emit('pointMove', props.point.uuid, [data.lng, data.lat]);
};

const onDragStart = () => {
  emit('pointDragStart', props.point.uuid);
};

const onDragEnd = () => {
  emit('pointDragEnd', props.point.uuid);
};
</script>

<template>
  <MglMarker
    :coordinates="point.coordinate"
    :draggable="true"
    @update:coordinates="onMove"
    @dragstart="onDragStart"
    @dragend="onDragEnd"
  >
    <template #marker>
      <button
        class="route-marker"
        :class="{
          'route-marker--selected': selected,
        }"
        type="button"
        aria-label="Выбрать вершину маршрута"
        :aria-pressed="selected"
        @click.stop="emit('pointClick', point.uuid)"
      />
    </template>
  </MglMarker>
</template>

<style scoped>
.route-marker {
  display: flex;
  align-items: center;
  justify-content: center;

  width: 36px;
  height: 36px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: transparent;

  cursor: grab;
}

.route-marker::before {
  content: '';
  display: block;

  width: 11px;
  height: 11px;
  border: 1.5px solid var(--color-sage-50);
  border-radius: 50%;
  background: var(--color-sage-600);
  box-shadow: 0 1px 3px var(--color-sage-900-alpha-25);

  transition:
    background 160ms ease,
    border-color 160ms ease,
    box-shadow 160ms ease,
    transform 160ms ease;
}

.route-marker:hover::before {
  background: var(--color-terracotta-500);
  border-color: var(--color-terracotta-50);
  box-shadow: 0 0 0 3px var(--color-terracotta-500-alpha-25);
  transform: scale(1.1);
}

.route-marker--selected::before {
  background: var(--color-terracotta-500);
  border-color: var(--color-terracotta-50);
  box-shadow: 0 0 0 3px var(--color-terracotta-500-alpha-25);
  transform: scale(1.1);
}

.route-marker--selected:hover::before {
  transform: scale(1.2);
}

.route-marker:active {
  cursor: grabbing;
}

@media (prefers-reduced-motion: reduce) {
  .route-marker::before {
    transition: none;
  }
}
</style>
