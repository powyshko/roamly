
<script setup lang="ts">
import { computed } from 'vue';
import {
  NButton,
  NForm,
  NFormItem,
  NInput,
  NDescriptions,
  NDescriptionsItem,
  NTag,
  NText,
  NDivider,
} from 'naive-ui';

import {
  RouteGeometrySource,
  RouteGeometryStatus,
} from '@/shared/types';

type Props = {
  pointsCount: number;
  routeDistance: string;
  geometrySource: RouteGeometrySource;
  geometryStatus: RouteGeometryStatus;
  isAddingStop: boolean;
};

type Emit = {
  toggleAddStopMode: [];
};

const {
  pointsCount,
  routeDistance,
  geometrySource,
  geometryStatus,
  isAddingStop,
} = defineProps<Props>();

const emit = defineEmits<Emit>();

const title = defineModel<string>('title', {
  required: true,
});

const description = defineModel<string>('description', {
  required: true,
});

const geometrySourceLabel = computed(() =>
  geometrySource === RouteGeometrySource.Manual
    ? 'Ручное построение'
    : 'Маршрутизация',
);

const geometryStatusLabel = computed(() =>
  geometryStatus === RouteGeometryStatus.Approved
    ? 'Утверждён'
    : 'Черновик',
);

const geometryStatusType = computed(() =>
  geometryStatus === RouteGeometryStatus.Approved
    ? 'success'
    : 'warning',
);
</script>

<template>
  <!-- Основные параметры -->
  <NForm label-placement="top">
    <NFormItem label="Название маршрута">
      <NInput
        v-model:value="title"
        placeholder="Например, Поездка к водопаду"
        maxlength="100"
      />
    </NFormItem>

    <NFormItem label="Описание">
      <NInput
        v-model:value="description"
        type="textarea"
        placeholder="Расскажите о маршруте..."
        :autosize="{ minRows: 3, maxRows: 6 }"
        maxlength="1000"
      />
    </NFormItem>
  </NForm>

  <NDivider />

  <!-- Информация о маршруте -->
  <NText
    strong
    tag="div"
    class="properties-content__section-title"
  >
    Информация о маршруте
  </NText>

  <NDescriptions
    class="properties-content__info-route"
    :column="1"
    label-placement="left"
    bordered
    size="small"
  >
    <NDescriptionsItem label="Количество точек">
      {{ pointsCount }}
    </NDescriptionsItem>

    <NDescriptionsItem label="Протяжённость">
      {{ routeDistance }}
    </NDescriptionsItem>
  </NDescriptions>

  <NDivider />

  <!-- Характеристики геометрии -->
  <NText
    strong
    tag="div"
    class="properties-content__section-title"
  >
    Геометрия маршрута
  </NText>

  <NDescriptions
    :column="1"
    label-placement="left"
    bordered
    size="small"
  >
    <NDescriptionsItem label="Источник">
      {{ geometrySourceLabel }}
    </NDescriptionsItem>

    <NDescriptionsItem label="Статус">
      <NTag :type="geometryStatusType">
        {{ geometryStatusLabel }}
      </NTag>
    </NDescriptionsItem>
  </NDescriptions>

  <NDivider />

  <!-- Остановки маршрута -->
  <NText
    strong
    tag="div"
    class="properties-content__section-title"
  >
    Остановки маршрута
  </NText>

  <NButton
    block
    :type="isAddingStop ? 'primary' : 'default'"
    :secondary="!isAddingStop"
    @click="emit('toggleAddStopMode')"
  >
    {{ isAddingStop ? 'Отменить добавление' : 'Добавить остановку' }}
  </NButton>

  <NText
    depth="3"
    class="properties-content__hint"
  >
    {{
      isAddingStop
        ? 'Нажмите на карте, чтобы разместить остановку'
        : 'Добавьте интересные места вдоль маршрута'
    }}
  </NText>
</template>

<style scoped>
.properties-content__section-title {
  margin-bottom: 12px;
}

.properties-content__info-route {
  margin-bottom: 12px;
}

.properties-content__hint {
  display: block;
  margin-top: 8px;
  font-size: 12px;
}
</style>
