import { describe, expect, it } from 'vitest'

import type { Transaction } from '../../../domain/transactions/transaction.types'

import { calculateReportingReport } from './reporting.report'
import type { ReportingSelection } from './reporting.selection'

function createTransaction(
  overrides: Partial<Transaction> & Pick<Transaction, 'id' | 'type' | 'amountMinor' | 'date'>,
): Transaction {
  return {
    currency: 'EUR',
    description: 'Test transaction',
    categoryId: null,
    accountId: 'account-1',
    destinationAccountId: null,
    createdAt: '2026-11-01T10:00:00.000Z',
    updatedAt: '2026-11-01T10:00:00.000Z',
    ...overrides,
  }
}

describe('calculateReportingReport', () => {
  const transactions: Transaction[] = [
    createTransaction({
      id: 'previous-income',
      type: 'income',
      amountMinor: 200_000,
      date: '2026-10-10',
    }),
    createTransaction({
      id: 'previous-expense',
      type: 'expense',
      amountMinor: 80_000,
      date: '2026-10-15',
    }),
    createTransaction({
      id: 'current-income',
      type: 'income',
      amountMinor: 250_000,
      date: '2026-11-05',
    }),
    createTransaction({
      id: 'current-expense',
      type: 'expense',
      amountMinor: 100_000,
      date: '2026-11-12',
    }),
    createTransaction({
      id: 'current-transfer',
      type: 'transfer',
      amountMinor: 50_000,
      date: '2026-11-18',
      destinationAccountId: 'account-2',
    }),
    createTransaction({
      id: 'outside-period',
      type: 'income',
      amountMinor: 500_000,
      date: '2026-09-20',
    }),
  ]

  it('calculates the selected month and its previous-month comparison', () => {
    const selection: ReportingSelection = {
      type: 'month',
      year: 2026,
      month: 11,
    }

    const result = calculateReportingReport(transactions, selection)

    expect(result.period).toEqual({
      startDate: '2026-11-01',
      endDate: '2026-11-30',
    })

    expect(result.summary).toEqual({
      incomeMinor: 250_000,
      expensesMinor: 100_000,
      netCashFlowMinor: 150_000,
      transactionCount: 2,
    })

    expect(result.comparison).toEqual({
      current: result.summary,
      previous: {
        incomeMinor: 200_000,
        expensesMinor: 80_000,
        netCashFlowMinor: 120_000,
        transactionCount: 2,
      },
      income: {
        currentMinor: 250_000,
        previousMinor: 200_000,
        differenceMinor: 50_000,
        percentageChange: 25,
      },
      expenses: {
        currentMinor: 100_000,
        previousMinor: 80_000,
        differenceMinor: 20_000,
        percentageChange: 25,
      },
      netCashFlow: {
        currentMinor: 150_000,
        previousMinor: 120_000,
        differenceMinor: 30_000,
        percentageChange: 25,
      },
    })
  })

  it('calculates a custom range without a comparison', () => {
    const selection: ReportingSelection = {
      type: 'custom',
      startDate: '2026-11-05',
      endDate: '2026-11-15',
    }

    const result = calculateReportingReport(transactions, selection)

    expect(result.period).toEqual({
      startDate: '2026-11-05',
      endDate: '2026-11-15',
    })

    expect(result.summary).toEqual({
      incomeMinor: 250_000,
      expensesMinor: 100_000,
      netCashFlowMinor: 150_000,
      transactionCount: 2,
    })

    expect(result.comparison).toBeNull()
  })

  it('compares a custom range matching a complete calendar month', () => {
    const selection: ReportingSelection = {
      type: 'custom',
      startDate: '2026-11-01',
      endDate: '2026-11-30',
    }

    const result = calculateReportingReport(transactions, selection)

    expect(result.comparison).not.toBeNull()
    expect(result.comparison?.previous).toEqual({
      incomeMinor: 200_000,
      expensesMinor: 80_000,
      netCashFlowMinor: 120_000,
      transactionCount: 2,
    })
  })

  it('returns no comparison for January 0001', () => {
    const selection: ReportingSelection = {
      type: 'month',
      year: 1,
      month: 1,
    }

    const result = calculateReportingReport([], selection)

    expect(result.comparison).toBeNull()
  })
})
