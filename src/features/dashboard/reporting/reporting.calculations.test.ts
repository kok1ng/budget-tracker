import { describe, expect, it } from 'vitest'

import type { Transaction } from '../../../domain/transactions/transaction.types'

import { calculateReportingSummary } from './reporting.calculations'
import type { ReportingPeriod } from './reporting.periods'

const november: ReportingPeriod = {
  startDate: '2026-11-01',
  endDate: '2026-11-30',
}

function createTransaction(
  overrides: Partial<Transaction> & Pick<Transaction, 'id' | 'date'>,
): Transaction {
  return {
    type: 'income',
    amountMinor: 10000,
    currency: 'USD',
    description: 'Test transaction',
    categoryId: null,
    accountId: 'account-1',
    destinationAccountId: null,
    createdAt: `${overrides.date}T10:00:00.000Z`,
    updatedAt: `${overrides.date}T10:00:00.000Z`,
    ...overrides,
  }
}

describe('calculateReportingSummary', () => {
  it('calculates income, expenses and net cash flow', () => {
    const transactions = [
      createTransaction({
        id: 'income-1',
        date: '2026-11-05',
        amountMinor: 150000,
      }),
      createTransaction({
        id: 'expense-1',
        date: '2026-11-10',
        type: 'expense',
        amountMinor: 40000,
      }),
      createTransaction({
        id: 'income-2',
        date: '2026-11-15',
        amountMinor: 50000,
      }),
    ]

    expect(calculateReportingSummary(transactions, november)).toEqual({
      incomeMinor: 200000,
      expensesMinor: 40000,
      netCashFlowMinor: 160000,
      transactionCount: 3,
    })
  })

  it('includes transactions on both period boundaries', () => {
    const transactions = [
      createTransaction({ id: 'start', date: '2026-11-01' }),
      createTransaction({ id: 'end', date: '2026-11-30' }),
    ]

    const result = calculateReportingSummary(transactions, november)

    expect(result.incomeMinor).toBe(20000)
    expect(result.transactionCount).toBe(2)
  })

  it('excludes transactions outside the selected period', () => {
    const transactions = [
      createTransaction({ id: 'before', date: '2026-10-31' }),
      createTransaction({ id: 'inside', date: '2026-11-15' }),
      createTransaction({ id: 'after', date: '2026-12-01' }),
    ]

    const result = calculateReportingSummary(transactions, november)

    expect(result.incomeMinor).toBe(10000)
    expect(result.transactionCount).toBe(1)
  })

  it('excludes transfers from income, expenses and transaction count', () => {
    const transactions = [
      createTransaction({ id: 'income', date: '2026-11-10' }),
      createTransaction({
        id: 'transfer',
        date: '2026-11-11',
        type: 'transfer',
        destinationAccountId: 'account-2',
        amountMinor: 50000,
      }),
    ]

    const result = calculateReportingSummary(transactions, november)

    expect(result.incomeMinor).toBe(10000)
    expect(result.expensesMinor).toBe(0)
    expect(result.netCashFlowMinor).toBe(10000)
    expect(result.transactionCount).toBe(1)
  })

  it('includes transactions from archived accounts', () => {
    const archivedExpense = createTransaction({
      id: 'archived-expense',
      date: '2026-11-12',
      type: 'expense',
      accountId: 'archived-account',
      amountMinor: 25000,
    })

    const result = calculateReportingSummary([archivedExpense], november)

    expect(result.expensesMinor).toBe(25000)
  })

  it('returns zero totals when there are no matching transactions', () => {
    const result = calculateReportingSummary([], november)

    expect(result).toEqual({
      incomeMinor: 0,
      expensesMinor: 0,
      netCashFlowMinor: 0,
      transactionCount: 0,
    })
  })

  it('supports custom date ranges', () => {
    const customPeriod = {
      startDate: '2026-11-10',
      endDate: '2026-11-20',
    }

    const transactions = [
      createTransaction({ id: 'before', date: '2026-11-09' }),
      createTransaction({ id: 'inside', date: '2026-11-15' }),
      createTransaction({ id: 'after', date: '2026-11-21' }),
    ]

    const result = calculateReportingSummary(transactions, customPeriod)

    expect(result.incomeMinor).toBe(10000)
    expect(result.transactionCount).toBe(1)
  })

  it('rejects invalid reporting periods', () => {
    expect(() =>
      calculateReportingSummary([], {
        startDate: '2026-11-30',
        endDate: '2026-11-01',
      }),
    ).toThrow(RangeError)
  })

  it.each(['income', 'expense'] as const)('rejects unsafe %s totals', (type) => {
    const transactions = [
      createTransaction({
        id: `${type}-1`,
        date: '2026-11-10',
        type,
        amountMinor: Number.MAX_SAFE_INTEGER,
      }),
      createTransaction({
        id: `${type}-2`,
        date: '2026-11-11',
        type,
        amountMinor: Number.MAX_SAFE_INTEGER,
      }),
    ]

    expect(() => calculateReportingSummary(transactions, november)).toThrow(RangeError)
  })
})
