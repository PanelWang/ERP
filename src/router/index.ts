import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import type { Role } from '../types'
import { routeAccess } from './access'
import AppLayout from '../components/AppLayout.vue'
import LoginView from '../views/LoginView.vue'
import DashboardView from '../views/DashboardView.vue'
import RecordsView from '../views/RecordsView.vue'
import ResultView from '../views/ResultView.vue'
import ModuleView from '../views/ModuleView.vue'
import ProfileView from '../views/ProfileView.vue'
import WorkbenchView from '../views/WorkbenchView.vue'

declare module 'vue-router' {
  interface RouteMeta {
    public?: boolean
    roles?: Role[]
    titleKey?: string
    groupKey?: string
  }
}

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/login', name: 'login', component: LoginView, meta: { public: true } },
    {
      path: '/',
      component: AppLayout,
      children: [
        { path: '', name: 'dashboard', component: DashboardView, meta: { titleKey: 'menu.dashboard', groupKey: 'menu.overview' } },
        { path: 'workbench', name: 'workbench', component: WorkbenchView, meta: { titleKey: 'menu.workbench', groupKey: 'menu.overview' } },
        { path: 'workbench/diagnostics', name: 'diagnostics', component: ModuleView, meta: { titleKey: 'workbench.communication.title', groupKey: 'menu.workbench' } },
        { path: 'workbench/approvals', name: 'approvals', component: ModuleView, meta: { titleKey: 'workbench.approvals.title', groupKey: 'menu.workbench' } },
        { path: 'system/menus', name: 'menus', component: ModuleView, meta: { titleKey: 'menu.menus', groupKey: 'menu.management', roles: ['admin'] } },
        { path: 'system/departments', name: 'departments', component: ModuleView, meta: { titleKey: 'menu.departments', groupKey: 'menu.management', roles: ['admin'] } },
        { path: 'system/roles', name: 'roles', component: ModuleView, meta: { titleKey: 'menu.roles', groupKey: 'menu.management', roles: ['admin'] } },
        { path: 'system/users', name: 'users', component: ModuleView, meta: { titleKey: 'menu.users', groupKey: 'menu.management', roles: ['admin'] } },
        { path: 'system/settings', name: 'system-settings', component: ModuleView, meta: { titleKey: 'menu.systemSettings', groupKey: 'menu.management', roles: ['admin'] } },
        { path: 'profile', name: 'profile', component: ProfileView, meta: { titleKey: 'layout.myProfile', groupKey: 'layout.account' } },
        { path: 'records', name: 'records', component: RecordsView, meta: { titleKey: 'records.title', groupKey: 'menu.workbench', roles: ['admin'] } },
        { path: '403', name: 'forbidden', component: ResultView, props: { kind: 'forbidden' }, meta: { titleKey: 'result.forbidden', groupKey: 'layout.system' } },
        { path: ':pathMatch(.*)*', name: 'not-found', component: ResultView, props: { kind: 'notFound' }, meta: { titleKey: 'result.notFound', groupKey: 'layout.system' } },
      ],
    },
  ],
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  await auth.restore()
  return routeAccess(to, auth.user)
})

router.onError((error) => console.error('Router navigation failed:', error))
