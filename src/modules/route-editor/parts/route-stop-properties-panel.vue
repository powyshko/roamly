
<script setup lang="ts">
import { NForm, NFormItem, NInput, NText } from 'naive-ui';

import type { RouteStop } from '@/shared/types';

const stop = defineModel<RouteStop>({
  required: true,
});
</script>

<template>
  <div class="route-stop-properties-panel">
    <NText
      strong
      tag="div"
      class="route-stop-properties-panel__title"
    >
      Редактирование остановки
    </NText>

    <NForm label-placement="top">
      <NFormItem label="Название остановки">
        <NInput
          v-model:value="stop.title"
          placeholder="Например, Водопад"
          maxlength="100"
        />
      </NFormItem>

      <NFormItem label="Описание">
        <NInput
          v-model:value="stop.description"
          type="textarea"
          placeholder="Расскажите об этом месте..."
          :autosize="{ minRows: 3, maxRows: 6 }"
          maxlength="1000"
        />
      </NFormItem>
    </NForm>
  </div>
</template>

<style scoped>
.route-stop-properties-panel__title {
  margin-bottom: 16px;
}
</style>
