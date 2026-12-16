<script setup lang="ts">
import { computed, h, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import {
  NBadge, NBreadcrumb, NBreadcrumbItem, NButton, NDrawer, NDrawerContent, NMenu, NPopover,
} from 'naive-ui'
import type { MenuOption } from 'naive-ui'
import { Icon } from '@iconify/vue'
import type { IconifyIcon } from '@iconify/types'
import accountIcon from '@iconify-icons/mdi/account-circle-outline'
import bellIcon from '@iconify-icons/mdi/bell-outline'
import chevronDownIcon from '@iconify-icons/mdi/chevron-down'
import dashboardIcon from '@iconify-icons/mdi/view-dashboard-outline'
import departmentIcon from '@iconify-icons/mdi/office-building-outline'
import factoryIcon from '@iconify-icons/mdi/factory'
import overviewIcon from '@iconify-icons/mdi/view-grid-outline'
import closeIcon from '@iconify-icons/mdi/close'
import fullscreenIcon from '@iconify-icons/mdi/fullscreen'
import fullscreenExitIcon from '@iconify-icons/mdi/fullscreen-exit'
import menuFoldIcon from '@iconify-icons/mdi/menu-open'
import menuIcon from '@iconify-icons/mdi/menu'
import menusIcon from '@iconify-icons/mdi/format-list-bulleted'
import paletteIcon from '@iconify-icons/mdi/palette-outline'
import pinIcon from '@iconify-icons/mdi/pin-outline'
import pinOffIcon from '@iconify-icons/mdi/pin-off-outline'
import profileIcon from '@iconify-icons/mdi/card-account-details-outline'
import refreshIcon from '@iconify-icons/mdi/refresh'
import maximizeIcon from '@iconify-icons/mdi/window-maximize'
import restoreIcon from '@iconify-icons/mdi/window-restore'
import rolesIcon from '@iconify-icons/mdi/shield-account-outline'
import settingsIcon from '@iconify-icons/mdi/cog-outline'
import systemIcon from '@iconify-icons/mdi/tune-variant'
import translateIcon from '@iconify-icons/mdi/translate'
import usersIcon from '@iconify-icons/mdi/account-group-outline'
import workbenchIcon from '@iconify-icons/mdi/desktop-mac-dashboard'
import logoutIcon from '@iconify-icons/mdi/logout'
import { useAuthStore } from '../stores/auth'
import { useSettingsStore } from '../stores/settings'

const { t } = useI18n()
const auth = useAuthStore()
const settings = useSettingsStore()
const route = useRoute()
const router = useRouter()
const drawerOpen = ref(false)
const sidebarCollapsed = ref(false)
const fullscreen = ref(false)
const notificationsOpen = ref(false)
const profileOpen = ref(false)
const maximized = ref(false)
const viewKey = ref(0)
const tabMenuOpen = ref(false)
const tabMenuX = ref(0)
const tabMenuY = ref(0)
const tabMenuName = ref('')
const readNotificationIds = ref<number[]>([])
type AppTab = { name: string; titleKey: string; pinned?: boolean }
const TAB_STORAGE_KEY = 'erp-tabs'
const storedTabs = sessionStorage.getItem(TAB_STORAGE_KEY)
const tabs = ref<AppTab[]>(storedTabs ? parseTabs(storedTabs) : [{ name: 'dashboard', titleKey: 'menu.dashboard', pinned: true }])
const notifications = computed(() => [
  { id: 1, title: t('notifications.production'), time: t('notifications.minutes', { value: 8 }), type: 'success' },
  { id: 2, title: t('notifications.inventory'), time: t('notifications.minutes', { value: 26 }), type: 'warning' },
  { id: 3, title: t('notifications.system'), time: t('notifications.hour'), type: 'info' },
])

const renderIcon = (icon: IconifyIcon) => () => h(Icon, { icon, class: 'text-xl' })
const menuNodeProps = () => ({ class: 'mb-[3px]' })
const collapsedMenuWrapperProps = () => ({ class: 'min-w-[180px] py-1 [&>.n-dropdown-option+.n-dropdown-option]:mt-[3px]' })
const collapsedMenuProps = {
  menuProps: collapsedMenuWrapperProps,
}
const menuOptions = computed<MenuOption[]>(() => {
  const overview: MenuOption = {
    label: t('menu.overview'),
    key: 'overview',
    icon: renderIcon(overviewIcon),
    children: [
      { key: 'dashboard', label: t('menu.dashboard'), icon: renderIcon(dashboardIcon) },
      { key: 'workbench', label: t('menu.workbench'), icon: renderIcon(workbenchIcon) },
    ],
  }
  if (auth.user?.role !== 'admin') return [overview]
  return [
    overview,
    {
      label: t('menu.management'),
      key: 'management',
      icon: renderIcon(systemIcon),
      children: [
        { key: 'menus', label: t('menu.menus'), icon: renderIcon(menusIcon) },
        { key: 'departments', label: t('menu.departments'), icon: renderIcon(departmentIcon) },
        { key: 'roles', label: t('menu.roles'), icon: renderIcon(rolesIcon) },
        { key: 'users', label: t('menu.users'), icon: renderIcon(usersIcon) },
        { key: 'system-settings', label: t('menu.systemSettings'), icon: renderIcon(settingsIcon) },
      ],
    },
  ]
})
const unreadCount = computed(() => notifications.value.filter((item) => !readNotificationIds.value.includes(item.id)).length)
const activeMenu = computed(() => String(route.name || 'dashboard'))
const breadcrumbGroup = computed(() => String(route.meta.groupKey || 'menu.overview'))
const breadcrumbTitle = computed(() => String(route.meta.titleKey || 'menu.dashboard'))

watch(() => route.fullPath, (fullPath, previous) => {
  drawerOpen.value = false
  notificationsOpen.value = false
  profileOpen.value = false
  if (!route.name || route.meta.public) return
  const tab = { name: String(route.name), titleKey: String(route.meta.titleKey || 'menu.dashboard') }
  if (!tabs.value.some((item) => item.name === tab.name)) tabs.value.push(tab)
  if (fullPath !== previous) sessionStorage.setItem(TAB_STORAGE_KEY, JSON.stringify(tabs.value))
}, { immediate: true })

function navigate(key: string) {
  void router.push({ name: key })
}

function parseTabs(value: string): AppTab[] {
  try {
    const parsed: unknown = JSON.parse(value)
    if (!Array.isArray(parsed)) throw new Error('Tabs are not an array')
    const valid = parsed.filter((item): item is AppTab =>
      typeof item === 'object' && item !== null &&
      typeof (item as AppTab).name === 'string' &&
      typeof (item as AppTab).titleKey === 'string' &&
      ((item as AppTab).pinned === undefined || typeof (item as AppTab).pinned === 'boolean'),
    )
    const dashboard = { name: 'dashboard', titleKey: 'menu.dashboard', pinned: true }
    const normalized = valid.filter((tab) => tab.name !== 'dashboard')
    return [dashboard, ...normalized]
  } catch {
    sessionStorage.removeItem(TAB_STORAGE_KEY)
    return [{ name: 'dashboard', titleKey: 'menu.dashboard', pinned: true }]
  }
}

function closeTab(name: string) {
  const index = tabs.value.findIndex((item) => item.name === name)
  if (index < 0) return
  if (tabs.value[index].pinned || tabs.value.length === 1) return
  const wasActive = activeMenu.value === name
  tabs.value.splice(index, 1)
  sessionStorage.setItem(TAB_STORAGE_KEY, JSON.stringify(tabs.value))
  if (wasActive) void router.push({ name: tabs.value[Math.max(0, index - 1)]?.name || 'dashboard' })
}

function persistTabs() {
  sessionStorage.setItem(TAB_STORAGE_KEY, JSON.stringify(tabs.value))
}

function openTabMenu(event: MouseEvent, name: string) {
  event.preventDefault()
  tabMenuName.value = name
  tabMenuX.value = event.clientX
  tabMenuY.value = event.clientY
  tabMenuOpen.value = true
}

function toggleTabPin(name: string) {
  if (name === 'dashboard') return
  const tab = tabs.value.find((item) => item.name === name)
  if (!tab) return
  tab.pinned = !tab.pinned
  tabs.value.sort((a, b) => {
    if (a.name === 'dashboard') return -1
    if (b.name === 'dashboard') return 1
    return Number(Boolean(b.pinned)) - Number(Boolean(a.pinned))
  })
  persistTabs()
  tabMenuOpen.value = false
}

async function reloadTab(name: string) {
  tabMenuOpen.value = false
  if (activeMenu.value !== name) await router.push({ name })
  viewKey.value += 1
}

async function maximizeTab(name: string) {
  tabMenuOpen.value = false
  if (activeMenu.value !== name) await router.push({ name })
  maximized.value = true
}

async function closeOtherTabs(name: string) {
  tabs.value = tabs.value.filter((tab) => tab.pinned || tab.name === name)
  if (!tabs.value.length) tabs.value = [{ name: 'dashboard', titleKey: 'menu.dashboard', pinned: true }]
  persistTabs()
  tabMenuOpen.value = false
  if (activeMenu.value !== name) await router.push({ name })
}

async function closeAllTabs() {
  tabs.value = tabs.value.filter((tab) => tab.pinned)
  if (!tabs.value.length) tabs.value = [{ name: 'dashboard', titleKey: 'menu.dashboard', pinned: true }]
  persistTabs()
  tabMenuOpen.value = false
  const target = tabs.value.some((tab) => tab.name === activeMenu.value) ? activeMenu.value : tabs.value[0].name
  await router.push({ name: target })
}

function handleTabShortcut(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    if (tabMenuOpen.value) tabMenuOpen.value = false
    else if (maximized.value) maximized.value = false
  }
}

function handleTabMenuOutside(event: PointerEvent) {
  if (!tabMenuOpen.value || !(event.target instanceof Element)) return
  if (!event.target.closest('.tab-context-menu')) tabMenuOpen.value = false
}

function userAction(key: string) {
  profileOpen.value = false
  if (key === 'logout') {
    auth.logout()
    void router.push({ name: 'login' })
  } else {
    navigate(key)
  }
}

function markNotificationRead(id: number) {
  if (!readNotificationIds.value.includes(id)) readNotificationIds.value = [...readNotificationIds.value, id]
}

function toggleLanguage() {
  settings.locale = settings.locale === 'zh-CN' ? 'en-US' : 'zh-CN'
}

function cycleTheme() {
  const themes = ['blue', 'teal', 'graphite'] as const
  settings.theme = themes[(themes.indexOf(settings.theme) + 1) % themes.length]
}

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch (error) {
    console.error('Unable to toggle fullscreen:', error)
  }
}

function syncFullscreen() {
  fullscreen.value = Boolean(document.fullscreenElement)
}

onMounted(() => {
  document.addEventListener('fullscreenchange', syncFullscreen)
  document.addEventListener('keydown', handleTabShortcut)
  document.addEventListener('pointerdown', handleTabMenuOutside, true)
})
onUnmounted(() => {
  document.removeEventListener('fullscreenchange', syncFullscreen)
  document.removeEventListener('keydown', handleTabShortcut)
  document.removeEventListener('pointerdown', handleTabMenuOutside, true)
})
</script>

<template>
  <div class="flex min-h-screen bg-page">
    <aside v-show="!maximized" class="sticky top-0 hidden h-screen shrink-0 flex-col overflow-x-hidden overflow-y-auto bg-sidebar text-white will-change-[width] [transition:width_160ms_cubic-bezier(.2,0,0,1)] lg:flex" :class="sidebarCollapsed ? 'w-[64px]' : 'w-[248px]'">
      <div class="relative flex h-[62px] shrink-0 items-center border-b border-white/10" :class="sidebarCollapsed ? 'justify-center' : 'justify-start'">
        <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand text-2xl will-change-transform [transform:translateZ(0)]" :class="sidebarCollapsed ? 'ml-0' : 'ml-4'"><Icon :icon="factoryIcon" /></span>
        <div class="ml-3 w-[172px] overflow-hidden whitespace-nowrap" :class="sidebarCollapsed ? 'invisible absolute' : 'visible'"><strong class="block truncate pr-3 text-base">{{ t('app.name') }}</strong><span class="block truncate pr-3 text-[10px] tracking-[.08em] text-white/55">{{ t('app.subtitle') }}</span></div>
      </div>
      <n-menu :value="activeMenu" :options="menuOptions" :node-props="menuNodeProps" :dropdown-props="collapsedMenuProps" :collapsed="sidebarCollapsed" :collapsed-width="64" :collapsed-icon-size="22" :default-expanded-keys="['overview', 'management']" inverted class="sidebar-menu flex-1 py-4 [&_.n-menu-item-content-header]:transition-none" @update:value="navigate" />
      <div v-if="!sidebarCollapsed" class="m-4 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-xs text-white/60">
        <div class="flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-[#36c58b]" />{{ t('app.demo') }}</div>
        <p class="mt-1 leading-5">{{ t('app.demoNotice') }}</p>
      </div>
    </aside>

    <div class="flex min-h-screen min-w-0 flex-1 flex-col">
      <header v-show="!maximized" class="sticky top-0 z-30 flex h-[62px] shrink-0 items-center justify-between gap-3 border-b border-line bg-surface/95 px-5 backdrop-blur sm:px-6">
        <div class="flex min-w-0 items-center gap-3">
          <n-button quaternary circle class="lg:!hidden" :aria-label="t('layout.openMenu')" @click="drawerOpen = true"><template #icon><Icon :icon="menuIcon" /></template></n-button>
          <n-button quaternary circle class="max-lg:!hidden" :aria-label="t(sidebarCollapsed ? 'layout.expandMenu' : 'layout.collapseMenu')" @click="sidebarCollapsed = !sidebarCollapsed"><template #icon><Icon :icon="sidebarCollapsed ? menuIcon : menuFoldIcon" /></template></n-button>
          <n-breadcrumb class="min-w-0 max-[560px]:hidden">
            <n-breadcrumb-item>{{ t(breadcrumbGroup) }}</n-breadcrumb-item>
            <n-breadcrumb-item>{{ t(breadcrumbTitle) }}</n-breadcrumb-item>
          </n-breadcrumb>
          <strong class="truncate text-sm sm:hidden">{{ t(breadcrumbTitle) }}</strong>
        </div>
        <div class="flex shrink-0 items-center gap-1 sm:gap-2">
          <n-button quaternary circle :aria-label="t('layout.switchLanguage')" @click="toggleLanguage"><template #icon><Icon :icon="translateIcon" /></template></n-button>
          <n-button quaternary circle :aria-label="t('layout.switchTheme')" @click="cycleTheme"><template #icon><Icon :icon="paletteIcon" /></template></n-button>
          <n-button quaternary circle :aria-label="t(fullscreen ? 'layout.exitFullscreen' : 'layout.enterFullscreen')" @click="toggleFullscreen"><template #icon><Icon :icon="fullscreen ? fullscreenExitIcon : fullscreenIcon" /></template></n-button>
          <n-popover v-model:show="notificationsOpen" trigger="click" placement="bottom-end" class="!w-[min(360px,calc(100vw-24px))]">
            <template #trigger>
              <n-badge :value="unreadCount" :max="9" :show-zero="false"><n-button quaternary circle :aria-label="t('layout.notifications')"><template #icon><Icon :icon="bellIcon" /></template></n-button></n-badge>
            </template>
            <div>
              <div class="flex items-center justify-between border-b border-line px-4 py-3"><strong class="text-sm">{{ t('layout.notifications') }}</strong><span class="text-xs text-muted">{{ t('layout.unread', { value: unreadCount }) }}</span></div>
              <button v-for="item in notifications" :key="item.id" type="button" class="flex w-full gap-3 border-b border-line px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-page" :class="readNotificationIds.includes(item.id) ? 'opacity-55' : ''" @click="markNotificationRead(item.id)">
                <span class="mt-1 h-2 w-2 shrink-0 rounded-full" :class="readNotificationIds.includes(item.id) ? 'bg-muted/40' : 'bg-brand'" />
                <span class="min-w-0"><span class="block text-sm leading-5">{{ item.title }}</span><span class="mt-1 block text-xs text-muted">{{ item.time }}</span><span v-if="readNotificationIds.includes(item.id)" class="mt-1 block text-[11px] text-muted">{{ t('layout.read') }}</span></span>
              </button>
            </div>
          </n-popover>
          <span class="mx-1 hidden h-6 w-px bg-line sm:block" />
          <n-popover v-model:show="profileOpen" trigger="click" placement="bottom-end" class="!w-[240px]">
            <template #trigger>
              <button type="button" class="flex items-center gap-2 rounded-lg px-1.5 py-1 text-left hover:bg-page">
                <span class="flex h-9 w-9 items-center justify-center rounded-full bg-brand-soft text-2xl text-brand"><Icon :icon="accountIcon" /></span>
                <span class="hidden min-w-0 md:block"><strong class="block max-w-28 truncate text-sm font-semibold text-foreground">{{ auth.user?.name }}</strong><small class="block text-[11px] text-muted">{{ t(auth.user?.role === 'admin' ? 'dashboard.admin' : 'dashboard.user') }}</small></span>
                <Icon :icon="chevronDownIcon" class="hidden text-muted md:block" />
              </button>
            </template>
            <div class="py-1">
              <button type="button" class="flex w-full items-center gap-3 px-4 py-3 text-left text-sm hover:bg-page" @click="userAction('profile')"><Icon :icon="profileIcon" class="text-lg text-muted" />{{ t('layout.myProfile') }}</button>
              <div class="mx-3 border-t border-line" />
              <button type="button" class="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-red-500 hover:bg-page" @click="userAction('logout')"><Icon :icon="logoutIcon" class="text-lg" />{{ t('nav.logout') }}</button>
            </div>
          </n-popover>
        </div>
      </header>

      <div v-show="!maximized" class="flex h-11 shrink-0 items-end gap-1 overflow-x-auto border-b border-line bg-page px-3 [scrollbar-width:thin] sm:px-6" role="tablist" :aria-label="t('layout.openPages')">
        <div
          v-for="tab in tabs"
          :key="tab.name"
          role="tab"
          class="group flex h-9 max-w-[180px] min-w-[124px] shrink-0 cursor-pointer items-center gap-2 rounded-t-lg border-x border-t px-3 text-sm transition-colors"
          :class="activeMenu === tab.name ? 'border-line bg-surface font-semibold text-brand' : 'border-transparent text-muted hover:bg-surface/70 hover:text-foreground'"
          :aria-selected="activeMenu === tab.name"
          @contextmenu="openTabMenu($event, tab.name)"
        >
          <button type="button" class="min-w-0 flex-1 cursor-pointer truncate text-left" @click="navigate(tab.name)">{{ t(tab.titleKey) }}</button>
          <Icon v-if="tab.pinned" :icon="pinIcon" class="shrink-0 text-xs text-muted" />
          <button v-else-if="tabs.length > 1" type="button" class="-mr-1 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-page hover:text-foreground" :aria-label="t('layout.closeTab', { name: t(tab.titleKey) })" @click="closeTab(tab.name)">
            <Icon :icon="closeIcon" class="text-base" />
          </button>
        </div>
      </div>

      <main class="flex-1 p-6"><router-view :key="viewKey" /></main>
      <footer v-show="!maximized" class="border-t border-line px-6 py-4 text-center text-xs text-muted">{{ t('layout.copyright', { year: new Date().getFullYear() }) }}</footer>
      <button v-if="maximized" type="button" class="group fixed top-4 right-4 z-40 flex h-10 items-center gap-2 rounded-full border border-line bg-surface/90 px-3 text-sm font-medium text-muted shadow-[0_8px_30px_rgba(15,35,60,0.16)] backdrop-blur transition hover:border-brand/30 hover:bg-surface hover:text-brand" :aria-label="t('layout.restorePage')" @click="maximized = false">
        <Icon :icon="restoreIcon" class="text-lg" /><span class="max-sm:hidden">{{ t('layout.restorePage') }}</span>
      </button>
    </div>

    <n-popover v-model:show="tabMenuOpen" :x="tabMenuX" :y="tabMenuY" placement="bottom-start" trigger="manual" :animated="false" content-class="tab-context-menu" class="!w-44">
      <div class="py-1">
        <button v-if="tabMenuName !== 'dashboard'" type="button" class="flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-page" @click="toggleTabPin(tabMenuName)"><Icon :icon="tabs.find(tab => tab.name === tabMenuName)?.pinned ? pinOffIcon : pinIcon" class="text-lg text-muted" />{{ t(tabs.find(tab => tab.name === tabMenuName)?.pinned ? 'layout.unpinTab' : 'layout.pinTab') }}</button>
        <button type="button" class="flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-page" @click="maximizeTab(tabMenuName)"><Icon :icon="maximizeIcon" class="text-lg text-muted" />{{ t('layout.maximizeTab') }}</button>
        <button type="button" class="flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-page" @click="reloadTab(tabMenuName)"><Icon :icon="refreshIcon" class="text-lg text-muted" />{{ t('layout.reloadTab') }}</button>
        <div class="mx-2 my-1 border-t border-line" />
        <button type="button" class="flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-page" @click="closeOtherTabs(tabMenuName)">{{ t('layout.closeOtherTabs') }}</button>
        <button type="button" class="flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-page" @click="closeAllTabs">{{ t('layout.closeAllTabs') }}</button>
      </div>
    </n-popover>

    <n-drawer v-model:show="drawerOpen" placement="left" :width="264">
      <n-drawer-content body-content-class="!bg-sidebar !p-0" header-class="!bg-sidebar !text-white" footer-class="!bg-sidebar" :title="t('app.name')" closable>
        <n-menu :value="activeMenu" :options="menuOptions" :node-props="menuNodeProps" :default-expanded-keys="['overview', 'management']" inverted class="py-4" @update:value="navigate" />
      </n-drawer-content>
    </n-drawer>
  </div>
</template>
