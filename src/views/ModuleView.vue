<script setup lang="ts">
import { NCard, NEmpty } from 'naive-ui'
import { useI18n } from 'vue-i18n'
import { Icon } from '@iconify/vue'
import folderIcon from '@iconify-icons/mdi/folder-cog-outline'

const { t } = useI18n()
</script>

<template>
  <div class="w-full">
    <n-card class="rounded-xl border-line shadow-[0_4px_18px_#172b4d08]">
      <div class="flex min-h-[360px] items-center justify-center">
        <div class="text-center">
          <span class="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-soft text-3xl text-brand"><Icon :icon="folderIcon" /></span>
          <n-empty :description="t('layout.modulePending')" />
        </div>
      </div>
    </n-card>
  </div>
</template>
