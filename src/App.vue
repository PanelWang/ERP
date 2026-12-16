<script setup lang="ts">
import { computed } from 'vue'
import { NConfigProvider, NDialogProvider, NMessageProvider, enUS, dateEnUS, zhCN, dateZhCN } from 'naive-ui'
import { useSettingsStore } from './stores/settings'

const settings = useSettingsStore()
const locale = computed(() => settings.locale === 'zh-CN' ? zhCN : enUS)
const dateLocale = computed(() => settings.locale === 'zh-CN' ? dateZhCN : dateEnUS)
</script>

<template>
  <n-config-provider :theme="settings.naiveTheme" :theme-overrides="settings.overrides" :locale="locale" :date-locale="dateLocale" class="min-h-screen">
    <n-message-provider>
      <n-dialog-provider>
        <router-view />
      </n-dialog-provider>
    </n-message-provider>
  </n-config-provider>
</template>
