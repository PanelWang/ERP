<script setup lang="ts">
import { computed } from 'vue'
import { NSelect } from 'naive-ui'
import { useI18n } from 'vue-i18n'
import { useSettingsStore } from '../stores/settings'

const settings = useSettingsStore()
const { t } = useI18n()
const themeOptions = computed(() => [
  { label: t('settings.blue'), value: 'blue' },
  { label: t('settings.graphite'), value: 'graphite' },
  { label: t('settings.teal'), value: 'teal' },
])
const languageOptions = [
  { label: '简体中文', value: 'zh-CN' },
  { label: 'English', value: 'en-US' },
]
</script>

<template>
  <div class="flex items-center gap-[10px] max-[560px]:gap-[5px]">
    <div class="w-[108px] max-[560px]:w-[94px]">
      <n-select v-model:value="settings.locale" :options="languageOptions" :aria-label="t('settings.language')" size="small" />
    </div>
    <div class="w-[125px] max-[560px]:w-[105px]">
      <n-select v-model:value="settings.theme" :options="themeOptions" :aria-label="t('settings.theme')" size="small" />
    </div>
  </div>
</template>
