<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { NAlert, NButton, NCheckbox, NSpin, useMessage } from 'naive-ui'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { Icon } from '@iconify/vue'
import arrowIcon from '@iconify-icons/mdi/arrow-top-right'
import checkIcon from '@iconify-icons/mdi/check'
import clipboardIcon from '@iconify-icons/mdi/clipboard-list-outline'
import warningIcon from '@iconify-icons/mdi/wifi-strength-alert-outline'
import { api } from '../api'
import { errorCode } from '../api/client'
import { errorMessage } from '../i18n'
import type { WorkbenchData } from '../types'

const { t } = useI18n()
const router = useRouter()
const message = useMessage()
const data = ref<WorkbenchData | null>(null)
const loading = ref(true)
const processing = ref<number | null>(null)
const error = ref('')
const pendingTodos = computed(() => data.value?.todos.filter((item) => item.status === 'pending') ?? [])
const groupedCommunications = computed(() => {
  const groups = new Map<string, WorkbenchData['communications']>()
  data.value?.communications.forEach((item) => groups.set(item.site, [...(groups.get(item.site) ?? []), item]))
  return [...groups.entries()]
})
let refreshTimer: ReturnType<typeof setInterval> | undefined

async function load() {
  loading.value = true
  error.value = ''
  try {
    data.value = await api.workbench()
  } catch (reason) {
    error.value = errorCode(reason)
  } finally {
    loading.value = false
  }
}

async function refreshSilently() {
  try {
    data.value = await api.workbench()
  } catch (reason) {
    error.value = errorCode(reason)
  }
}

async function completeTodo(id: number) {
  processing.value = id
  try {
    data.value = await api.completeTodo(id)
    message.success(t('workbench.completed'))
  } catch (reason) {
    message.error(errorMessage(errorCode(reason)))
  } finally {
    processing.value = null
  }
}

async function toggleMilestone(id: number) {
  processing.value = id
  try {
    data.value = await api.toggleMilestone(id)
  } catch (reason) {
    message.error(errorMessage(errorCode(reason)))
  } finally {
    processing.value = null
  }
}

function openResults() {
  void router.push({ name: 'dashboard' })
}

function openDiagnostics(site: string) {
  void router.push({ name: 'diagnostics', query: { site } })
}

function openApprovals() {
  void router.push({ name: 'approvals' })
}

function riskClass(risk: 'good' | 'warning' | 'danger') {
  return risk === 'good' ? 'bg-emerald-500' : risk === 'warning' ? 'bg-amber-500' : 'bg-red-500'
}

onMounted(() => {
  void load()
  refreshTimer = setInterval(refreshSilently, 60_000)
})
onUnmounted(() => {
  if (refreshTimer) clearInterval(refreshTimer)
})
</script>

<template>
  <div class="w-full">
    <n-alert v-if="error" type="error">{{ errorMessage(error) }}</n-alert>
    <n-spin :show="loading">
      <div v-if="data" class="grid grid-cols-12 gap-5 max-lg:gap-4">
        <div class="col-span-8 flex min-w-0 flex-col gap-5 max-lg:col-span-12">
          <section class="rounded-xl border border-line bg-surface p-5 shadow-[0_3px_16px_#172b4d06]">
            <div class="flex items-center justify-between gap-3"><div><h2 class="text-base font-bold">{{ t('workbench.todos.title') }}</h2><p class="mt-1 text-xs text-muted">{{ t('workbench.updated', { time: new Date(data.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }) }}</p></div><span class="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">{{ pendingTodos.length }}</span></div>
            <div class="mt-4 divide-y divide-line">
              <div v-for="todo in pendingTodos" :key="todo.id" class="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <span class="h-9 w-1 shrink-0 rounded-full" :class="todo.priority === 'urgent' ? 'bg-red-500' : todo.priority === 'high' ? 'bg-amber-500' : 'bg-brand'" />
                <div class="min-w-0 flex-1"><div class="flex flex-wrap items-center gap-2"><strong class="truncate text-sm">{{ todo.title }}</strong><span class="rounded bg-page px-2 py-0.5 text-[10px] text-muted">{{ t(`workbench.priority.${todo.priority}`) }}</span></div><p class="mt-1 text-xs text-muted">{{ t('workbench.owner') }} {{ todo.owner }} · {{ t('workbench.due') }} {{ todo.due }}</p></div>
                <n-button size="small" type="primary" :loading="processing === todo.id" @click="completeTodo(todo.id)"><template #icon><Icon :icon="checkIcon" /></template>{{ t('workbench.handle') }}</n-button>
              </div>
              <div v-if="!pendingTodos.length" class="py-8 text-center text-sm text-muted">{{ t('workbench.todos.empty') }}</div>
            </div>
          </section>

          <section class="rounded-xl border border-line bg-surface p-5 shadow-[0_3px_16px_#172b4d06]">
            <h2 class="text-base font-bold">{{ t('workbench.projects.title') }}</h2>
            <div class="mt-4 space-y-5">
              <div v-for="project in data.projects" :key="project.id">
                <div class="flex items-center justify-between gap-3 text-sm"><strong>{{ project.name }}</strong><span class="text-xs text-muted">{{ project.owner }} · {{ project.milestone }}</span></div>
                <div class="mt-2 flex items-center gap-3"><div class="h-2 flex-1 overflow-hidden rounded-full bg-page"><div class="h-full rounded-full transition-[width]" :class="riskClass(project.risk)" :style="{ width: `${project.progress}%` }" /></div><strong class="w-10 text-right text-xs">{{ project.progress }}%</strong></div>
                <div class="relative mx-1 mt-2 flex h-4 items-start justify-between"><i v-for="point in 4" :key="point" class="h-2.5 w-2.5 rounded-full border-2 border-surface" :class="point <= Math.ceil(project.progress / 25) ? riskClass(project.risk) : 'bg-line'" /></div>
                <p class="text-[11px]" :class="project.risk === 'danger' ? 'text-red-500' : project.risk === 'warning' ? 'text-amber-600' : 'text-muted'">{{ project.note }}</p>
              </div>
            </div>
          </section>

          <section class="rounded-xl border border-line bg-surface p-5 shadow-[0_3px_16px_#172b4d06]">
            <div class="flex items-center justify-between"><h2 class="text-base font-bold">{{ t('workbench.communication.title') }}</h2><span class="flex items-center gap-1 text-xs text-red-500"><Icon :icon="warningIcon" />{{ data.communications.length }} {{ t('workbench.communication.events') }}</span></div>
            <div class="mt-4 divide-y divide-line">
              <button v-for="[site, events] in groupedCommunications" :key="site" type="button" class="flex w-full items-center gap-3 py-3 text-left first:pt-0 last:pb-0 hover:text-brand" @click="openDiagnostics(site)">
                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-xl text-red-500 graphite:bg-red-950/30"><Icon :icon="warningIcon" /></span>
                <span class="min-w-0 flex-1"><strong class="block text-sm">{{ site }}</strong><span class="mt-1 block truncate text-xs text-muted">{{ events.map(item => `${item.device} · ${t(`workbench.communication.${item.type}`)} ${item.since}`).join(' / ') }}</span></span>
                <span class="text-xs text-muted">{{ events.length }} {{ t('workbench.communication.records') }}</span><Icon :icon="arrowIcon" />
              </button>
            </div>
          </section>
        </div>

        <div class="col-span-4 flex min-w-0 flex-col gap-5 max-lg:col-span-12">
          <section class="rounded-xl border border-line bg-surface p-5 shadow-[0_3px_16px_#172b4d06]">
            <div class="flex items-center justify-between"><h2 class="text-base font-bold">{{ t('workbench.approvals.title') }}</h2><span class="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-soft text-brand"><Icon :icon="clipboardIcon" /></span></div>
            <div class="mt-5 flex items-end justify-between"><strong class="text-4xl font-bold tracking-[-.04em]">{{ data.approvals.total }}</strong><span class="text-xs text-muted">{{ t('workbench.approvals.pending') }}</span></div>
            <div class="mt-5 space-y-3"><div v-for="group in data.approvals.groups" :key="group.type" class="flex items-center justify-between text-sm"><span class="text-muted">{{ t(`workbench.approvals.${group.type}`) }}</span><span class="font-semibold">{{ group.count }}</span></div></div>
            <n-button type="primary" block class="mt-5" @click="openApprovals">{{ t('workbench.approvals.open') }}<template #icon><Icon :icon="arrowIcon" /></template></n-button>
          </section>

          <section class="rounded-xl border border-line bg-surface p-5 shadow-[0_3px_16px_#172b4d06]">
            <h2 class="text-base font-bold">{{ t('workbench.milestones.title') }}</h2>
            <div class="mt-4 divide-y divide-line">
              <label v-for="milestone in data.milestones" :key="milestone.id" class="flex cursor-pointer items-start gap-3 py-3 first:pt-0 last:pb-0">
                <n-checkbox :checked="milestone.done" :disabled="processing === milestone.id" class="mt-0.5" @update:checked="toggleMilestone(milestone.id)" />
                <span class="min-w-0 flex-1"><strong class="block text-sm" :class="milestone.done ? 'text-muted line-through' : ''">{{ milestone.name }}</strong><span class="mt-1 block text-xs text-muted">{{ milestone.project }} · {{ milestone.due }}</span></span>
              </label>
            </div>
          </section>

          <section class="rounded-xl border border-dashed border-line bg-surface p-4 text-center">
            <p class="text-xs leading-5 text-muted">{{ t('workbench.resultsHint') }}</p>
            <button type="button" class="mt-2 inline-flex items-center gap-1 text-sm font-medium text-brand hover:opacity-80" @click="openResults">{{ t('workbench.openResults') }}<Icon :icon="arrowIcon" /></button>
          </section>
        </div>
      </div>
    </n-spin>
  </div>
</template>
