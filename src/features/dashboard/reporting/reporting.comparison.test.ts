import { describe, expect, it } from 'vitest'

import type { ReportingSummary } from './reporting.calculations'

import { calculateReportingComparison } from './reporting.comparison'

describe('calculateReportingComparison', () => {
  const previous: ReportingSummary = {
    incomeMinor: 100_000,
    expensesMinor: 60_000,
    netCashFlowMinor: 40_000,
    transactionCount: 10,
  }

  it('calculates differences and percentage changes', () => {
    const current: ReportingSummary = {
      incomeMinor: 120_000,
      expensesMinor: 75_000,
      netCashFlowMinor: 45_000,
      transactionCount: 12,
    }

    expect(calculateReportingComparison(current, previous)).toEqual({
      current,
      previous,
      income: {
        currentMinor: 120_000,
        previousMinor: 100_000,
        differenceMinor: 20_000,
        percentageChange: 20,
      },
      expenses: {
        currentMinor: 75_000,
        previousMinor: 60_000,
        differenceMinor: 15_000,
        percentageChange: 25,
      },
      netCashFlow: {
        currentMinor: 45_000,
        previousMinor: 40_000,
        differenceMinor: 5_000,
        percentageChange: 12.5,
      },
    })
  })

  it('returns null percentage changes when previous values are zero', () => {
    const current: ReportingSummary = {
      incomeMinor: 50_000,
      expensesMinor: 20_000,
      netCashFlowMinor: 30_000,
      transactionCount: 5,
    }

    const zeroPrevious: ReportingSummary = {
      incomeMinor: 0,
      expensesMinor: 0,
      netCashFlowMinor: 0,
      transactionCount: 0,
    }

    const result = calculateReportingComparison(current, zeroPrevious)

    expect(result.income.percentageChange).toBeNull()
    expect(result.expenses.percentageChange).toBeNull()
    expect(result.netCashFlow.percentageChange).toBeNull()
  })

  it('handles negative previous net cash flow', () => {
    const current: ReportingSummary = {
      incomeMinor: 50_000,
      expensesMinor: 100_000,
      netCashFlowMinor: -50_000,
      transactionCount: 8,
    }

    const previousNegative: ReportingSummary = {
      incomeMinor: 40_000,
      expensesMinor: 140_000,
      netCashFlowMinor: -100_000,
      transactionCount: 9,
    }

    const result = calculateReportingComparison(current, previousNegative)

    expect(result.netCashFlow).toEqual({
      currentMinor: -50_000,
      previousMinor: -100_000,
      differenceMinor: 50_000,
      percentageChange: 50,
    })
  })

  it('handles a change from negative to positive net cash flow', () => {
    const current: ReportingSummary = {
      incomeMinor: 150_000,
      expensesMinor: 100_000,
      netCashFlowMinor: 50_000,
      transactionCount: 10,
    }

    const previousNegative: ReportingSummary = {
      incomeMinor: 50_000,
      expensesMinor: 150_000,
      netCashFlowMinor: -100_000,
      transactionCount: 10,
    }

    const result = calculateReportingComparison(current, previousNegative)

    expect(result.netCashFlow.differenceMinor).toBe(150_000)
    expect(result.netCashFlow.percentageChange).toBe(150)
  })

  it('handles a change from positive to negative net cash flow', () => {
    const current: ReportingSummary = {
      incomeMinor: 50_000,
      expensesMinor: 100_000,
      netCashFlowMinor: -50_000,
      transactionCount: 10,
    }

    const previousPositive: ReportingSummary = {
      incomeMinor: 150_000,
      expensesMinor: 50_000,
      netCashFlowMinor: 100_000,
      transactionCount: 10,
    }

    const result = calculateReportingComparison(current, previousPositive)

    expect(result.netCashFlow.differenceMinor).toBe(-150_000)
    expect(result.netCashFlow.percentageChange).toBe(-150)
  })

  it('throws when a metric difference exceeds the safe integer limit', () => {
    const current: ReportingSummary = {
      incomeMinor: Number.MAX_SAFE_INTEGER,
      expensesMinor: 0,
      netCashFlowMinor: Number.MAX_SAFE_INTEGER,
      transactionCount: 1,
    }

    const previousLarge: ReportingSummary = {
      incomeMinor: -1,
      expensesMinor: 0,
      netCashFlowMinor: -1,
      transactionCount: 1,
    }

    expect(() => calculateReportingComparison(current, previousLarge)).toThrow(RangeError)
  })
})
