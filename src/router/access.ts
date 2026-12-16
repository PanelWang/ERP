import type { RouteLocationNormalized } from 'vue-router'
import type { User } from '../types'

export function routeAccess(to: Pick<RouteLocationNormalized, 'name' | 'fullPath' | 'meta'>, user: User | null) {
  if (!to.meta.public && !user) return { name: 'login', query: { redirect: to.fullPath } }
  if (to.name === 'login' && user) return { name: 'dashboard' }
  if (to.meta.roles && user && !to.meta.roles.includes(user.role)) return { name: 'forbidden' }
  return true
}
