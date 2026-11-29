import type { Transaction } from '../../../domain/transactions/transaction.types'

import { calculateReportingSummary } from './reporting.calculations'
import type { ReportingSummary } from './reporting.calculations'
import { calculateReportingComparison } from './reporting.comparison'
import type { ReportingComparison } from './reporting.comparison'
import {
  getComparisonPeriodFromSelection,
  getReportingPeriodFromSelection,
} from './reporting.selection'
import type { ReportingSelection } from './reporting.selection'
import type { ReportingPeriod } from './reporting.periods'

export interface ReportingReport {
  period: ReportingPeriod
  summary: ReportingSummary
  comparison: ReportingComparison | null
}

export function calculateReportingReport(
  transactions: Transaction[],
  selection: ReportingSelection,
): ReportingReport {
  const period = getReportingPeriodFromSelection(selection)
  const summary = calculateReportingSummary(transactions, period)

  const comparisonPeriod = getComparisonPeriodFromSelection(selection)

  if (!comparisonPeriod) {
    return {
      period,
      summary,
      comparison: null,
    }
  }

  const previousSummary = calculateReportingSummary(transactions, comparisonPeriod)

  return {
    period,
    summary,
    comparison: calculateReportingComparison(summary, previousSummary),
  }
}
