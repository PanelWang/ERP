import { request } from './client'
import type { DashboardData, DemoRecord, LoginResult, RecordInput, SocialProvider, User, WorkbenchData } from '../types'

export const api = {
  login: (username: string, password: string) => request<LoginResult>('post', '/auth/login', { username, password }),
  socialLogin: (provider: SocialProvider) => request<LoginResult>('post', '/auth/social', { provider }),
  me: () => request<User>('get', '/auth/me'),
  dashboard: () => request<DashboardData>('get', '/dashboard'),
  workbench: () => request<WorkbenchData>('get', '/workbench'),
  completeTodo: (id: number) => request<WorkbenchData>('post', `/workbench/todos/${id}/complete`),
  toggleMilestone: (id: number) => request<WorkbenchData>('post', `/workbench/milestones/${id}/toggle`),
  listRecords: () => request<DemoRecord[]>('get', '/records'),
  createRecord: (input: RecordInput) => request<DemoRecord>('post', '/records', input),
  updateRecord: (id: number, input: RecordInput) => request<DemoRecord>('put', `/records/${id}`, input),
  deleteRecord: (id: number) => request<null>('delete', `/records/${id}`),
}
