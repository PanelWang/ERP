<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { NAlert, NSelect, NSpin } from 'naive-ui'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Icon } from '@iconify/vue'
import arrowIcon from '@iconify-icons/mdi/arrow-top-right'
import alertIcon from '@iconify-icons/mdi/alert-decagram-outline'
import checkIcon from '@iconify-icons/mdi/check-circle-outline'
import cashIcon from '@iconify-icons/mdi/cash-multiple'
import chartIcon from '@iconify-icons/mdi/chart-timeline-variant'
import riskIcon from '@iconify-icons/mdi/shield-alert-outline'
import { api } from '../api'
import { errorCode } from '../api/client'
import { errorMessage } from '../i18n'
import type { DashboardData, DashboardKpi } from '../types'
import { METRIC_DICTIONARY } from '../domain/metrics'

const { t } = useI18n()
const router = useRouter()
const data = ref<DashboardData | null>(null)
const loading = ref(true)
const error = ref('')
const standard = ref<'management' | 'statutory'>('management')
const trendWidth = 720
const trendHeight = 150
const pad = 24

const kpiMeta = computed(() => ({
  revenue: { label: METRIC_DICTIONARY.revenue.labelKey, icon: chartIcon },
  margin: { label: METRIC_DICTIONARY.margin.labelKey, icon: checkIcon },
  profit: { label: METRIC_DICTIONARY.profit.labelKey, icon: chartIcon },
  cashFlow: { label: METRIC_DICTIONARY.cashFlow.labelKey, icon: cashIcon },
  cashDays: { label: METRIC_DICTIONARY.cashDays.labelKey, icon: cashIcon },
  risk: { label: METRIC_DICTIONARY.risk.labelKey, icon: riskIcon },
}))
const trendSeries = computed(() => {
  if (!data.value) return []
  return [
    { key: 'revenue', color: 'var(--color-brand)', values: data.value.trend.revenue, label: t('dashboard.trend.revenue') },
    { key: 'margin', color: '#12a594', values: data.value.trend.margin, label: t('dashboard.trend.margin') },
    { key: 'profit', color: '#f0a230', values: data.value.trend.profit, label: t('dashboard.trend.profit') },
  ]
})
const displayedWarnings = computed(() => {
  if (standard.value === 'management') return data.value?.warnings ?? []
  return (data.value?.warnings ?? []).map((warning) => ({
    ...warning,
    value: warning.id === 1 ? '¥ 2,350 万' : warning.id === 2 ? '+5.9%' : '40 → 44 天',
  }))
})

function points(values: number[]) {
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = Math.max(1, max - min)
  return values.map((value, index) => `${pad + index * (trendWidth - pad * 2) / 11},${trendHeight - pad - (value - min) / span * (trendHeight - pad * 2)}`).join(' ')
}

function statusText(status: DashboardKpi['status']) {
  return status === 'good' ? 'text-emerald-600' : status === 'warning' ? 'text-amber-600' : 'text-red-500'
}

function formatKpi(kpi: DashboardKpi) {
  const definition = METRIC_DICTIONARY[kpi.id]
  const number = new Intl.NumberFormat(undefined, {
    minimumFractionDigits: definition.decimals,
    maximumFractionDigits: definition.decimals,
  }).format(kpi.value)
  return `${definition.currency ? '¥ ' : ''}${number}${t(definition.unitKey)}`
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    data.value = await api.dashboard()
  } catch (reason) {
    error.value = errorCode(reason)
  } finally {
    loading.value = false
  }
}

function showKpi(kpi: DashboardKpi) {
  void router.push({ name: 'workbench', query: { metric: kpi.id } })
}

onMounted(load)
</script>

<template>
  <div class="w-full">
    <n-alert v-if="error" type="error">{{ errorMessage(error) }}</n-alert>
    <n-spin :show="loading">
      <div v-if="data" class="relative grid grid-cols-12 gap-4 xl:gap-5 [@media(max-height:800px)]:gap-3">
        <div class="absolute -top-4 right-0 text-[11px] text-muted"><span class="inline-flex items-center gap-1.5"><span class="h-1.5 w-1.5 rounded-full bg-emerald-500" />{{ t('dashboard.cutoff', { time: new Date(data.updatedAt).toLocaleString([], { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }) }) }}</span></div>
        <div
          v-for="kpi in data.kpis"
          :key="kpi.id"
          role="link"
          tabindex="0"
          class="group col-span-2 min-h-[116px] cursor-pointer rounded-xl border border-line bg-surface p-4 text-left shadow-[0_3px_16px_#172b4d06] transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-[0_8px_24px_#172b4d10] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand max-xl:col-span-4 max-[700px]:col-span-6 [@media(max-height:800px)]:min-h-[100px] [@media(max-height:800px)]:p-3"
          @click="showKpi(kpi)"
          @keydown.enter="showKpi(kpi)"
          @keydown.space.prevent="showKpi(kpi)"
        >
          <div class="flex items-center justify-between gap-2"><span class="truncate text-xs font-medium text-muted">{{ t(kpiMeta[kpi.id].label) }}</span><span class="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-soft text-sm text-brand"><Icon :icon="kpiMeta[kpi.id].icon" /></span></div>
          <strong class="mt-2 block truncate text-[clamp(25px,2.1vw,40px)] leading-none font-bold tracking-[-.04em] text-foreground [@media(max-height:800px)]:mt-1 [@media(max-height:800px)]:text-[26px]">{{ formatKpi(kpi) }}</strong>
          <div class="mt-2 flex items-end justify-between gap-1 text-[11px] leading-4 [@media(max-height:800px)]:mt-1"><span :class="statusText(kpi.status)">{{ kpi.change > 0 ? '↑' : '↓' }} {{ Math.abs(kpi.change) }}% {{ t('dashboard.yoy') }}</span><span class="text-muted">{{ t('dashboard.budget') }} {{ kpi.target }}%</span></div>
        </div>

        <section class="col-span-8 min-w-0 rounded-xl border border-line bg-surface p-4 shadow-[0_3px_16px_#172b4d06] max-lg:col-span-12 [@media(max-height:800px)]:p-3">
          <div class="flex items-center justify-between gap-3"><div><h2 class="text-base font-bold">{{ t('dashboard.trend.title') }}</h2><p class="mt-1 text-[11px] text-muted">{{ t('dashboard.updatedAt', { time: new Date(data.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }) }}</p></div><span class="text-[11px] text-muted">{{ t('dashboard.daily') }}</span></div>
          <div class="mt-2 flex flex-wrap gap-4 text-[11px] text-muted"><span v-for="series in trendSeries" :key="series.key" class="inline-flex items-center gap-1.5"><i class="h-2 w-2 rounded-full" :style="{ background: series.color }" />{{ series.label }}</span></div>
          <svg :viewBox="`0 0 ${trendWidth} ${trendHeight}`" class="mt-1 h-[132px] w-full overflow-visible [@media(max-height:800px)]:h-[92px]" role="img" :aria-label="t('dashboard.trend.title')">
            <line v-for="line in 4" :key="line" :x1="pad" :x2="trendWidth - pad" :y1="pad + (line - 1) * 34" :y2="pad + (line - 1) * 34" class="stroke-line" stroke-dasharray="4 5" />
            <polyline v-for="series in trendSeries" :key="series.key" :points="points(series.values)" fill="none" :stroke="series.color" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
            <g v-for="(month, index) in data.months" :key="month"><text :x="pad + index * (trendWidth - pad * 2) / 11" :y="trendHeight - 5" text-anchor="middle" class="fill-muted" font-size="10">{{ month }}{{ t('dashboard.month') }}</text></g>
          </svg>
        </section>

        <section class="col-span-4 min-w-0 rounded-xl border border-line bg-surface p-4 shadow-[0_3px_16px_#172b4d06] max-lg:col-span-12 [@media(max-height:800px)]:p-3">
          <div class="flex items-center justify-between gap-2"><div class="flex items-baseline gap-2"><h2 class="text-base font-bold">{{ t('dashboard.alerts.title') }}</h2><span class="text-[10px] text-muted">{{ t('dashboard.hourly') }}</span></div><n-select v-model:value="standard" size="tiny" class="!w-[92px]" :options="[{ label: t('dashboard.management'), value: 'management' }, { label: t('dashboard.statutory'), value: 'statutory' }]" /></div>
          <div class="mt-3 space-y-2 [@media(max-height:800px)]:mt-2 [@media(max-height:800px)]:space-y-1">
            <div v-for="warning in displayedWarnings" :key="warning.id" class="flex items-center gap-2 rounded-lg bg-page px-3 py-2 [@media(max-height:800px)]:py-1"><Icon :icon="alertIcon" :class="warning.level === 'danger' ? 'text-red-500' : 'text-amber-500'" /><div class="min-w-0 flex-1"><p class="truncate text-xs font-medium">{{ warning.title }}</p><p class="text-[10px] text-muted">{{ warning.value }}</p></div><Icon :icon="arrowIcon" class="text-muted" /></div>
          </div>
          <div class="mt-3 flex items-start gap-2 border-t border-line pt-3 [@media(max-height:800px)]:mt-2 [@media(max-height:800px)]:pt-2"><span class="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-brand" /><div class="text-[11px] leading-5 text-muted">{{ t(standard === 'management' ? 'dashboard.managementNote' : 'dashboard.statutoryNote') }}</div></div>
        </section>

        <section class="col-span-6 min-w-0 rounded-xl border border-line bg-surface p-4 shadow-[0_3px_16px_#172b4d06] max-lg:col-span-12 [@media(max-height:800px)]:p-3">
          <div class="flex items-center justify-between"><h2 class="text-base font-bold">{{ t('dashboard.funnel.title') }}</h2><span class="text-[11px] text-muted">{{ t('dashboard.funnel.business') }}</span></div>
          <div class="mt-3 grid h-[126px] grid-cols-6 items-end gap-2 [@media(max-height:800px)]:mt-2 [@media(max-height:800px)]:h-[92px]">
            <div v-for="(stage, index) in data.funnel" :key="stage.label" class="flex h-full flex-col items-center justify-end gap-1">
              <strong class="text-xs text-foreground">{{ stage.value }}%</strong>
              <div class="w-full rounded-t-md bg-brand/80 transition-colors hover:bg-brand" :style="{ height: `${stage.value * .54}px`, opacity: 1 - index * .07 }" />
              <span class="text-center text-[10px] text-muted">{{ t(`dashboard.funnel.${stage.label}`) }}</span>
            </div>
          </div>
          <div class="mt-3 grid grid-cols-3 gap-2 border-t border-line pt-3 text-[11px] text-muted max-[560px]:grid-cols-1 [@media(max-height:800px)]:mt-2 [@media(max-height:800px)]:pt-2"><span>{{ t('dashboard.reconcile.contract') }} <strong class="text-foreground">-2.1%</strong></span><span>{{ t('dashboard.reconcile.tax') }} <strong class="text-foreground">-1.4%</strong></span><span>{{ t('dashboard.reconcile.timing') }} <strong class="text-foreground">+3.5%</strong></span></div>
        </section>

        <section class="col-span-6 min-w-0 rounded-xl border border-line bg-surface p-4 shadow-[0_3px_16px_#172b4d06] max-lg:col-span-12 [@media(max-height:800px)]:p-3">
          <div class="flex items-center justify-between"><h2 class="text-base font-bold">{{ t('dashboard.bridge.title') }}</h2><span class="text-[11px] text-muted">{{ t('dashboard.unit') }}</span></div>
          <div class="mt-3 grid grid-cols-1 gap-3">
            <div v-for="(bridge, index) in [data.profitBridge, data.cashBridge]" :key="index">
              <div class="mb-1 flex items-center justify-between"><strong class="text-xs">{{ t(index === 0 ? 'dashboard.bridge.profit' : 'dashboard.bridge.cash') }}</strong><span class="text-[10px] text-muted">{{ t(index === 0 ? 'dashboard.bridge.profitBasis' : 'dashboard.bridge.cashBasis') }}</span></div>
              <div class="flex h-[82px] items-end gap-1.5 [@media(max-height:800px)]:h-[42px]">
                <div v-for="item in bridge" :key="item.label" class="group flex min-w-0 flex-1 flex-col items-center justify-end">
                  <span class="mb-1 text-[9px]">{{ item.value > 0 ? '+' : '' }}{{ item.value }}</span>
                  <div class="w-full rounded-t" :class="item.value >= 0 ? 'bg-brand' : 'bg-amber-500'" :style="{ height: `${Math.max(10, Math.abs(item.value) / Math.max(...bridge.map(bar => Math.abs(bar.value))) * 38)}px` }" />
                  <span class="mt-1 w-full truncate text-center text-[9px] text-muted">{{ t(`dashboard.bridge.${item.label}`) }}</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </n-spin>
  </div>
</template>
