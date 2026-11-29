import {
  getCalendarMonthPeriod,
  getPreviousCalendarMonthPeriod,
  isValidReportingPeriod,
  isWholeCalendarMonth,
} from './reporting.periods'
import type { ReportingPeriod } from './reporting.periods'

export type ReportingSelection =
  | {
      type: 'month'
      year: number
      month: number
    }
  | {
      type: 'custom'
      startDate: string
      endDate: string
    }

export function getReportingPeriodFromSelection(selection: ReportingSelection): ReportingPeriod {
  if (selection.type === 'month') {
    return getCalendarMonthPeriod(selection.year, selection.month)
  }

  const period: ReportingPeriod = {
    startDate: selection.startDate,
    endDate: selection.endDate,
  }

  if (!isValidReportingPeriod(period)) {
    throw new RangeError('Invalid custom reporting period')
  }

  return period
}

export function getComparisonPeriodFromSelection(
  selection: ReportingSelection,
): ReportingPeriod | null {
  const period = getReportingPeriodFromSelection(selection)

  if (!isWholeCalendarMonth(period)) {
    return null
  }

  return getPreviousCalendarMonthPeriod(period)
}
