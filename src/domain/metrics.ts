import type { DashboardKpi } from '../types'

export const METRIC_DICTIONARY: Record<DashboardKpi['id'], { labelKey: string; unitKey: string; decimals: number; currency?: boolean }> = {
  revenue: { labelKey: 'dashboard.kpi.revenue', unitKey: 'dashboard.unitLabels.hundredMillion', decimals: 2, currency: true },
  margin: { labelKey: 'dashboard.kpi.margin', unitKey: 'dashboard.unitLabels.percent', decimals: 1 },
  profit: { labelKey: 'dashboard.kpi.profit', unitKey: 'dashboard.unitLabels.hundredMillion', decimals: 2, currency: true },
  cashFlow: { labelKey: 'dashboard.kpi.cashFlow', unitKey: 'dashboard.unitLabels.tenThousand', decimals: 0, currency: true },
  cashDays: { labelKey: 'dashboard.kpi.cashDays', unitKey: 'dashboard.unitLabels.days', decimals: 0 },
  risk: { labelKey: 'dashboard.kpi.risk', unitKey: 'dashboard.unitLabels.risk', decimals: 0 },
}
