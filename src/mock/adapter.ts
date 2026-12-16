import { AxiosError, AxiosHeaders } from 'axios'
import type { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import Mock from 'mockjs'
import type { ApiResponse, DashboardData, DemoRecord, RecordInput, Role, User, WorkbenchData } from '../types'

const users: Record<string, { password: string; token: string; user: User }> = {
  admin: { password: 'admin123', token: 'demo-admin', user: { name: 'admin', role: 'admin' } },
  user: { password: 'user123', token: 'demo-user', user: { name: 'user', role: 'user' } },
}

function initialRecords(): DemoRecord[] {
  return Array.from({ length: 5 }, (_, index) => ({
    id: index + 1,
    code: `MAT-${String(index + 1).padStart(3, '0')}`,
    name: `Material ${index + 1}`,
    quantity: Mock.Random.integer(20, 200),
  }))
}

let records = initialRecords()
let nextId = 6
let workbench: WorkbenchData = {
  updatedAt: new Date().toISOString(),
  todos: [
    { id: 1, title: '确认华东回款承诺函', owner: '王敏', due: '10:30', priority: 'urgent', status: 'pending' },
    { id: 2, title: '审核 Q4 原材料锁价方案', owner: '李强', due: '12:00', priority: 'high', status: 'pending' },
    { id: 3, title: '复核西安产线停机原因', owner: '陈伟', due: '15:30', priority: 'high', status: 'pending' },
    { id: 4, title: '补充供应商准入资料', owner: '周芳', due: '17:00', priority: 'normal', status: 'pending' },
  ],
  projects: [
    { id: 1, name: 'MES 二期上线', progress: 78, risk: 'warning', owner: '张涛', milestone: '联调验收', note: '接口联调延期 1 天' },
    { id: 2, name: '成都工厂扩产', progress: 64, risk: 'good', owner: '刘洋', milestone: '设备安装', note: '按计划推进' },
    { id: 3, name: '核心供应商切换', progress: 42, risk: 'danger', owner: '赵敏', milestone: '样件验证', note: '品质文件未齐，需采购介入' },
  ],
  communications: [
    { id: 1, site: '西安一厂', type: 'offline', since: '8 分钟', device: 'PLC-AX-07', impact: '产线数据中断' },
    { id: 2, site: '西安一厂', type: 'timeout', since: '3 分钟', device: 'GW-EDGE-02', impact: '接口响应超时' },
    { id: 3, site: '苏州二厂', type: 'offline', since: '21 分钟', device: 'RFID-PORT-12', impact: '扫码采集异常' },
  ],
  approvals: { total: 12, groups: [{ type: 'purchase', count: 6 }, { type: 'payment', count: 4 }, { type: 'expense', count: 2 }] },
  milestones: [
    { id: 1, name: 'MES 用户验收', project: 'MES 二期上线', due: '周三 15:00', done: false },
    { id: 2, name: '设备到货确认', project: '成都工厂扩产', due: '周四 10:00', done: false },
    { id: 3, name: '新供应商样件评审', project: '核心供应商切换', due: '周五 14:00', done: false },
  ],
}

function dashboardData(): DashboardData {
  return {
    updatedAt: new Date().toISOString(),
    kpis: [
      { id: 'revenue', value: 8.62, change: 12.8, target: 96.4, status: 'good' },
      { id: 'margin', value: 28.6, change: 1.7, target: 101.2, status: 'good' },
      { id: 'profit', value: 1.34, change: 9.3, target: 94.8, status: 'warning' },
      { id: 'cashFlow', value: 9860, change: -4.6, target: 91.5, status: 'danger' },
      { id: 'cashDays', value: 146, change: 18, target: 108.1, status: 'good' },
      { id: 'risk', value: 23, change: -6, target: 76.9, status: 'warning' },
    ],
    months: ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'],
    trend: {
      revenue: [42, 47, 45, 54, 58, 55, 63, 67, 70, 74, 79, 86],
      margin: [24, 25, 25.5, 26, 27.2, 26.8, 28, 27.6, 28.4, 29, 28.8, 28.6],
      profit: [8, 9.2, 8.8, 10.5, 11.4, 11, 12.2, 12.8, 13.1, 13.5, 14.1, 15.4],
    },
    warnings: [
      { id: 1, title: '华东回款逾期', level: 'danger', value: '¥ 2,180 万' },
      { id: 2, title: '核心物料价格上涨', level: 'warning', value: '+6.8%' },
      { id: 3, title: '库存周转放缓', level: 'warning', value: '38 → 42 天' },
    ],
    actions: ['重点跟进三家客户回款', '核准 Q4 原材料锁价方案'],
    funnel: [
      { label: 'contract', value: 100 },
      { label: 'shipment', value: 91 },
      { label: 'receipt', value: 86 },
      { label: 'invoice', value: 76 },
      { label: 'recognized', value: 68 },
      { label: 'collection', value: 59 },
    ],
    profitBridge: [
      { label: 'revenue', value: 862 },
      { label: 'cost', value: -615 },
      { label: 'expense', value: -113 },
      { label: 'finalProfit', value: 134 },
    ],
    cashBridge: [
      { label: 'opening', value: 182 },
      { label: 'operating', value: 98 },
      { label: 'investment', value: -46 },
      { label: 'financing', value: -18 },
      { label: 'closing', value: 216 },
    ],
  }
}

export function resetMockData() {
  records = initialRecords()
  nextId = 6
  workbench.updatedAt = new Date().toISOString()
  workbench.todos.forEach((item) => { item.status = 'pending' })
  workbench.milestones.forEach((item) => { item.done = false })
}

function respond<T>(config: InternalAxiosRequestConfig, status: number, code: string, data: T): AxiosResponse<ApiResponse<T>> {
  return { data: { code, data }, status, statusText: status === 200 ? 'OK' : 'Error', headers: new AxiosHeaders(), config }
}

function fail(config: InternalAxiosRequestConfig, status: number, code: string): never {
  const response = respond(config, status, code, null)
  throw new AxiosError(code, status >= 500 ? AxiosError.ERR_BAD_RESPONSE : AxiosError.ERR_BAD_REQUEST, config, undefined, response)
}

function bodyOf(config: InternalAxiosRequestConfig): unknown {
  if (typeof config.data !== 'string') return config.data
  try {
    return JSON.parse(config.data) as unknown
  } catch {
    return fail(config, 400, 'invalidInput')
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isRecordInput(value: unknown): value is RecordInput {
  return isObject(value) && typeof value.code === 'string' && value.code.trim().length > 0 &&
    typeof value.name === 'string' && value.name.trim().length > 0 &&
    typeof value.quantity === 'number' && Number.isInteger(value.quantity) && value.quantity >= 0
}

function currentUser(config: InternalAxiosRequestConfig): User {
  const token = config.headers.get('Authorization')
  const entry = Object.values(users).find((item) => `Bearer ${item.token}` === token)
  if (!entry) return fail(config, 401, 'unauthorized')
  return entry.user
}

function requireRole(config: InternalAxiosRequestConfig, role: Role) {
  if (currentUser(config).role !== role) fail(config, 403, 'forbidden')
}

export const mockAdapter: AxiosAdapter = async (config) => {
  const method = config.method?.toLowerCase()
  const path = config.url?.split('?')[0]

  if (method === 'post' && path === '/auth/login') {
    const body = bodyOf(config)
    if (!isObject(body) || typeof body.username !== 'string' || typeof body.password !== 'string') {
      return fail(config, 400, 'invalidInput')
    }
    const entry = Object.hasOwn(users, body.username) ? users[body.username] : undefined
    if (!entry || entry.password !== body.password) return fail(config, 401, 'invalidCredentials')
    return respond(config, 200, 'ok', { token: entry.token, user: entry.user })
  }

  if (method === 'post' && path === '/auth/social') {
    const body = bodyOf(config)
    if (!isObject(body) || (body.provider !== 'wechat' && body.provider !== 'alipay')) {
      return fail(config, 400, 'invalidInput')
    }
    const entry = users.user
    return respond(config, 200, 'ok', { token: entry.token, user: entry.user })
  }

  if (method === 'get' && path === '/auth/me') {
    return respond(config, 200, 'ok', currentUser(config))
  }

  if (method === 'get' && path === '/dashboard') {
    currentUser(config)
    return respond(config, 200, 'ok', dashboardData())
  }

  if (method === 'get' && path === '/workbench') {
    currentUser(config)
    return respond(config, 200, 'ok', structuredClone(workbench))
  }

  const todoMatch = path?.match(/^\/workbench\/todos\/(\d+)\/complete$/)
  if (method === 'post' && todoMatch) {
    currentUser(config)
    const todo = workbench.todos.find((item) => item.id === Number(todoMatch[1]))
    if (!todo) return fail(config, 404, 'notFound')
    todo.status = 'done'
    workbench.updatedAt = new Date().toISOString()
    return respond(config, 200, 'ok', structuredClone(workbench))
  }

  const milestoneMatch = path?.match(/^\/workbench\/milestones\/(\d+)\/toggle$/)
  if (method === 'post' && milestoneMatch) {
    currentUser(config)
    const milestone = workbench.milestones.find((item) => item.id === Number(milestoneMatch[1]))
    if (!milestone) return fail(config, 404, 'notFound')
    milestone.done = !milestone.done
    workbench.updatedAt = new Date().toISOString()
    return respond(config, 200, 'ok', structuredClone(workbench))
  }

  if (path === '/records' && method === 'get') {
    currentUser(config)
    return respond(config, 200, 'ok', records.map((record) => ({ ...record })))
  }

  if (path === '/records' && method === 'post') {
    requireRole(config, 'admin')
    const input = bodyOf(config)
    if (!isRecordInput(input)) return fail(config, 400, 'invalidInput')
    const record = { id: nextId++, code: input.code.trim(), name: input.name.trim(), quantity: input.quantity }
    records.push(record)
    return respond(config, 200, 'ok', { ...record })
  }

  const match = path?.match(/^\/records\/(\d+)$/)
  if (match && (method === 'put' || method === 'delete')) {
    requireRole(config, 'admin')
    const index = records.findIndex((record) => record.id === Number(match[1]))
    if (index < 0) return fail(config, 404, 'notFound')
    if (method === 'delete') {
      records.splice(index, 1)
      return respond(config, 200, 'ok', null)
    }
    const input = bodyOf(config)
    if (!isRecordInput(input)) return fail(config, 400, 'invalidInput')
    const record = { id: Number(match[1]), code: input.code.trim(), name: input.name.trim(), quantity: input.quantity }
    records[index] = record
    return respond(config, 200, 'ok', { ...record })
  }

  return fail(config, 404, 'notFound')
}
