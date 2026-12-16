export type Role = 'admin' | 'user'
export type SocialProvider = 'wechat' | 'alipay'

export interface User {
  name: string
  role: Role
}

export interface LoginResult {
  token: string
  user: User
}

export interface DemoRecord {
  id: number
  code: string
  name: string
  quantity: number
}

export type RecordInput = Omit<DemoRecord, 'id'>

export interface DashboardKpi {
  id: 'revenue' | 'margin' | 'profit' | 'cashFlow' | 'cashDays' | 'risk'
  value: number
  change: number
  target: number
  status: 'good' | 'warning' | 'danger'
}

export interface DashboardData {
  updatedAt: string
  kpis: DashboardKpi[]
  months: string[]
  trend: { revenue: number[]; margin: number[]; profit: number[] }
  warnings: Array<{ id: number; title: string; level: 'warning' | 'danger'; value: string }>
  actions: string[]
  funnel: Array<{ label: string; value: number }>
  profitBridge: Array<{ label: string; value: number }>
  cashBridge: Array<{ label: string; value: number }>
}

export interface WorkbenchData {
  updatedAt: string
  todos: Array<{ id: number; title: string; owner: string; due: string; priority: 'urgent' | 'high' | 'normal'; status: 'pending' | 'done' }>
  projects: Array<{ id: number; name: string; progress: number; risk: 'good' | 'warning' | 'danger'; owner: string; milestone: string; note: string }>
  communications: Array<{ id: number; site: string; type: 'offline' | 'timeout'; since: string; device: string; impact: string }>
  approvals: { total: number; groups: Array<{ type: 'purchase' | 'payment' | 'expense'; count: number }> }
  milestones: Array<{ id: number; name: string; project: string; due: string; done: boolean }>
}

export interface ApiResponse<T> {
  code: string
  data: T
}
