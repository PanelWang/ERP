import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

const storage = new Map<string, string>()
const session = new Map<string, string>()
vi.stubGlobal('localStorage', {
  getItem: (key: string) => storage.get(key) ?? null,
  setItem: (key: string, value: string) => storage.set(key, value),
  removeItem: (key: string) => storage.delete(key),
  clear: () => storage.clear(),
})
vi.stubGlobal('sessionStorage', {
  getItem: (key: string) => session.get(key) ?? null,
  setItem: (key: string, value: string) => session.set(key, value),
  removeItem: (key: string) => session.delete(key),
  clear: () => session.clear(),
})

const { api } = await import('../src/api')
const { client, TOKEN_KEY } = await import('../src/api/client')
const { resetMockData } = await import('../src/mock/adapter')
const { useAuthStore } = await import('../src/stores/auth')
const { routeAccess } = await import('../src/router/access')
const { isCaptchaMatch, PIECE_MAX, TRACK_MAX } = await import('../src/components/captcha')

beforeEach(() => {
  storage.clear()
  session.clear()
  resetMockData()
  setActivePinia(createPinia())
})

describe('mock API', () => {
  it('authenticates demo accounts and rejects invalid credentials', async () => {
    await expect(api.login('admin', 'wrong')).rejects.toMatchObject({ response: { status: 401, data: { code: 'invalidCredentials' } } })
    await expect(api.login('__proto__', 'anything')).rejects.toMatchObject({ response: { status: 401 } })
    expect(await api.login('user', 'user123')).toMatchObject({ token: 'demo-user', user: { role: 'user' } })
  })

  it('only accepts supported providers for simulated social login', async () => {
    expect(await api.socialLogin('wechat')).toMatchObject({ token: 'demo-user', user: { role: 'user' } })
    expect(await api.socialLogin('alipay')).toMatchObject({ token: 'demo-user', user: { role: 'user' } })
    await expect(client.post('/auth/social', { provider: 'other' })).rejects.toMatchObject({ response: { status: 400 } })
  })

  it('provides an authenticated operating dashboard dataset', async () => {
    await expect(api.dashboard()).rejects.toMatchObject({ response: { status: 401 } })
    storage.set(TOKEN_KEY, 'demo-user')
    const dashboard = await api.dashboard()
    expect(dashboard.kpis).toHaveLength(6)
    expect(dashboard.months).toHaveLength(12)
    expect(dashboard.trend.revenue).toHaveLength(12)
    expect(dashboard.funnel.map((item) => item.label)).toEqual(['contract', 'shipment', 'receipt', 'invoice', 'recognized', 'collection'])
  })

  it('provides actionable workbench items and persists state in mock memory', async () => {
    storage.set(TOKEN_KEY, 'demo-user')
    const initial = await api.workbench()
    const todo = initial.todos.find((item) => item.status === 'pending')!
    const afterTodo = await api.completeTodo(todo.id)
    expect(afterTodo.todos.find((item) => item.id === todo.id)?.status).toBe('done')
    const milestone = initial.milestones[0]
    const afterMilestone = await api.toggleMilestone(milestone.id)
    expect(afterMilestone.milestones.find((item) => item.id === milestone.id)?.done).toBe(true)
  })

  it('enforces access and rejects unknown endpoints without network fallback', async () => {
    await expect(api.listRecords()).rejects.toMatchObject({ response: { status: 401 } })
    storage.set(TOKEN_KEY, 'demo-user')
    await expect(api.createRecord({ code: 'A', name: 'A', quantity: 1 })).rejects.toMatchObject({ response: { status: 403 } })
    await expect(client.get('https://example.invalid/unknown')).rejects.toMatchObject({ response: { status: 404 } })
  })

  it('validates input and supports in-memory create, update, delete, and reset', async () => {
    storage.set(TOKEN_KEY, 'demo-admin')
    const original = await api.listRecords()
    await expect(api.createRecord({ code: ' ', name: 'A', quantity: 1 })).rejects.toMatchObject({ response: { status: 400 } })
    await expect(api.createRecord({ code: 'A', name: 'A', quantity: -1 })).rejects.toMatchObject({ response: { status: 400 } })
    const created = await api.createRecord({ code: ' NEW ', name: ' Demo ', quantity: 2 })
    expect(created).toMatchObject({ code: 'NEW', name: 'Demo', quantity: 2 })
    await api.updateRecord(created.id, { code: 'NEW', name: 'Updated', quantity: 8 })
    expect((await api.listRecords()).find((item) => item.id === created.id)?.quantity).toBe(8)
    await api.deleteRecord(created.id)
    await expect(api.deleteRecord(created.id)).rejects.toMatchObject({ response: { status: 404 } })
    await api.createRecord({ code: 'TEMP', name: 'Temporary', quantity: 1 })
    resetMockData()
    expect(await api.listRecords()).toHaveLength(original.length)
    expect((await api.listRecords()).some((item) => item.code === 'TEMP')).toBe(false)
  })
})

describe('authentication and routing', () => {
  it('restores a saved session, and clears an invalid one', async () => {
    const auth = useAuthStore()
    await auth.login('admin', 'admin123', true)
    expect(storage.get(TOKEN_KEY)).toBe('demo-admin')
    setActivePinia(createPinia())
    const restored = useAuthStore()
    await restored.restore()
    expect(restored.user?.role).toBe('admin')
    restored.logout()
    expect(storage.has(TOKEN_KEY)).toBe(false)
    storage.set(TOKEN_KEY, 'invalid')
    setActivePinia(createPinia())
    await useAuthStore().restore()
    expect(storage.has(TOKEN_KEY)).toBe(false)
  })

  it('keeps unremembered login in the current tab and replaces stale storage', async () => {
    const auth = useAuthStore()
    storage.set(TOKEN_KEY, 'demo-user')
    await auth.login('admin', 'admin123', false)
    expect(storage.has(TOKEN_KEY)).toBe(false)
    expect(session.get(TOKEN_KEY)).toBe('demo-admin')
    setActivePinia(createPinia())
    const restored = useAuthStore()
    await restored.restore()
    expect(restored.user?.role).toBe('admin')
    await restored.socialLogin('alipay', true)
    expect(session.has(TOKEN_KEY)).toBe(false)
    expect(storage.get(TOKEN_KEY)).toBe('demo-user')
    expect((await api.me()).role).toBe('user')
    restored.logout()
    expect(storage.has(TOKEN_KEY)).toBe(false)
    expect(session.has(TOKEN_KEY)).toBe(false)
  })

  it('redirects unauthenticated and unauthorized users and permits administrators', () => {
    const route = { name: 'records', fullPath: '/records?x=1', meta: { roles: ['admin' as const] } }
    expect(routeAccess(route, null)).toEqual({ name: 'login', query: { redirect: '/records?x=1' } })
    expect(routeAccess(route, { name: 'user', role: 'user' })).toEqual({ name: 'forbidden' })
    expect(routeAccess(route, { name: 'admin', role: 'admin' })).toBe(true)
    expect(routeAccess({ name: 'login', fullPath: '/login', meta: { public: true } }, { name: 'admin', role: 'admin' })).toEqual({ name: 'dashboard' })
    const systemRoute = { name: 'departments', fullPath: '/system/departments', meta: { roles: ['admin' as const] } }
    expect(routeAccess(systemRoute, { name: 'user', role: 'user' })).toEqual({ name: 'forbidden' })
    expect(routeAccess(systemRoute, { name: 'admin', role: 'admin' })).toBe(true)
  })

  describe('puzzle validation', () => {
    it('accepts alignment within five image units and rejects positions beyond that', () => {
      const position = 150
      const aligned = position / TRACK_MAX * PIECE_MAX
      expect(isCaptchaMatch(position, aligned + 5)).toBe(true)
      expect(isCaptchaMatch(position, aligned - 5)).toBe(true)
      expect(isCaptchaMatch(position, aligned + 5.01)).toBe(false)
      expect(isCaptchaMatch(position, aligned - 5.01)).toBe(false)
    })
  })
})
