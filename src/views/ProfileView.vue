<script setup lang="ts">
import { NButton, NCard, NDescriptions, NDescriptionsItem, NTag } from 'naive-ui'
import { useI18n } from 'vue-i18n'
import { Icon } from '@iconify/vue'
import accountIcon from '@iconify-icons/mdi/account-circle-outline'
import { useAuthStore } from '../stores/auth'

const { t } = useI18n()
const auth = useAuthStore()
</script>

<template>
  <div class="w-full">
    <n-card class="rounded-xl border-line shadow-[0_4px_18px_#172b4d08]">
      <div class="flex items-center gap-5 max-[560px]:flex-col max-[560px]:items-start">
        <span class="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-5xl text-brand"><Icon :icon="accountIcon" /></span>
        <div class="min-w-0 flex-1">
          <h2 class="text-xl font-bold text-foreground">{{ auth.user?.name }}</h2>
          <p class="mt-1 text-sm text-muted">{{ t('layout.profileAccount') }}</p>
          <n-tag class="mt-3" type="success">{{ t(auth.user?.role === 'admin' ? 'dashboard.admin' : 'dashboard.user') }}</n-tag>
        </div>
        <n-button disabled>{{ t('layout.editProfile') }}</n-button>
      </div>
      <n-descriptions label-placement="left" bordered :column="1" class="mt-8">
        <n-descriptions-item :label="t('layout.nickname')">{{ auth.user?.name }}</n-descriptions-item>
        <n-descriptions-item :label="t('layout.role')">{{ t(auth.user?.role === 'admin' ? 'dashboard.admin' : 'dashboard.user') }}</n-descriptions-item>
        <n-descriptions-item :label="t('layout.environment')">{{ t('app.demo') }}</n-descriptions-item>
      </n-descriptions>
    </n-card>
  </div>
</template>
