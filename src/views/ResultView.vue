<script setup lang="ts">
import { NButton, NResult } from 'naive-ui'
import { useI18n } from 'vue-i18n'
defineProps<{ kind: 'forbidden' | 'notFound' }>()
const { t } = useI18n()
</script>

<template>
  <n-result :status="kind === 'forbidden' ? '403' : '404'" :title="t(`result.${kind}`)" :description="t(`result.${kind}Description`)">
    <template #footer><router-link :to="{ name: 'dashboard' }"><n-button>{{ t('result.back') }}</n-button></router-link></template>
  </n-result>
</template>
