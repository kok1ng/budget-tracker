import type { MoneyMinor } from '../../../domain/money/money.types'

import type { ReportingSummary } from './reporting.calculations'

export interface ReportingMetricComparison {
  currentMinor: MoneyMinor
  previousMinor: MoneyMinor
  differenceMinor: MoneyMinor
  percentageChange: number | null
}

export interface ReportingComparison {
  current: ReportingSummary
  previous: ReportingSummary
  income: ReportingMetricComparison
  expenses: ReportingMetricComparison
  netCashFlow: ReportingMetricComparison
}

function calculatePercentageChange(current: number, previous: number): number | null {
  if (previous === 0) {
    return null
  }

  return ((current - previous) / Math.abs(previous)) * 100
}

function compareMetric(current: number, previous: number): ReportingMetricComparison {
  const differenceMinor = current - previous

  if (!Number.isSafeInteger(differenceMinor)) {
    throw new RangeError('Reporting difference exceeds the safe integer limit')
  }

  return {
    currentMinor: current,
    previousMinor: previous,
    differenceMinor,
    percentageChange: calculatePercentageChange(current, previous),
  }
}

export function calculateReportingComparison(
  current: ReportingSummary,
  previous: ReportingSummary,
): ReportingComparison {
  return {
    current,
    previous,
    income: compareMetric(current.incomeMinor, previous.incomeMinor),
    expenses: compareMetric(current.expensesMinor, previous.expensesMinor),
    netCashFlow: compareMetric(current.netCashFlowMinor, previous.netCashFlowMinor),
  }
}
