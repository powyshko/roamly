<script setup lang="ts">
import { MglMarker } from '@indoorequal/vue-maplibre-gl';
import { LocationOutline } from '@vicons/ionicons5';
import type { RouteStop } from '@/shared/types';

type Props = {
  stop: RouteStop;
  selected?: boolean;
};

type Emit = {
  stopClick: [uuid: string];
}

defineProps<Props>();
const emit = defineEmits<Emit>();
</script>

<template>
  <MglMarker :coordinates="stop.coordinate">
    <template #marker>
      <div
        class="route-stop-marker"
        :class="{ 'route-stop-marker--selected': selected }"
        :title="stop.title || 'Остановка маршрута'"
        @click.stop="emit('stopClick', stop.uuid)"
      >
        <LocationOutline :size="18" />
      </div>
    </template>
  </MglMarker>
</template>

<style scoped>
.route-stop-marker {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  color: var(--color-white);
  background: var(--color-terracotta-500);
  border: 2px solid var(--color-terracotta-50);
  border-radius: 50%;
  box-shadow: 0 2px 8px var(--color-sage-900-alpha-35);
  cursor: pointer;
  transition: transform 0.15s ease;
}

.route-stop-marker:hover {
  transform: scale(1.15);
}

.route-stop-marker--selected {
  transform: scale(1.2);
  box-shadow:
    0 0 0 4px var(--color-terracotta-500-alpha-25),
    0 2px 8px var(--color-sage-900-alpha-35);
}
</style>
