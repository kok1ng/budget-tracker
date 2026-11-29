import { describe, expect, it } from 'vitest'

import type { Category } from '../../../domain/categories/category.types'
import type { Transaction } from '../../../domain/transactions/transaction.types'

import { calculateCategoryBreakdown } from './reporting.categories'
import type { ReportingPeriod } from './reporting.periods'

const november: ReportingPeriod = {
  startDate: '2026-11-01',
  endDate: '2026-11-30',
}

const categories: Category[] = [
  {
    id: 'groceries',
    name: 'Groceries',
    type: 'expense',
    createdAt: '2026-01-01T10:00:00.000Z',
    updatedAt: '2026-01-01T10:00:00.000Z',
  },
  {
    id: 'transport',
    name: 'Transport',
    type: 'expense',
    createdAt: '2026-01-01T10:00:00.000Z',
    updatedAt: '2026-01-01T10:00:00.000Z',
  },
  {
    id: 'salary',
    name: 'Salary',
    type: 'income',
    createdAt: '2026-01-01T10:00:00.000Z',
    updatedAt: '2026-01-01T10:00:00.000Z',
  },
]

function createTransaction(
  overrides: Partial<Transaction> & Pick<Transaction, 'id' | 'date'>,
): Transaction {
  return {
    type: 'expense',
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

describe('calculateCategoryBreakdown', () => {
  it('groups transactions by category and calculates percentages', () => {
    const transactions = [
      createTransaction({
        id: 'expense-1',
        date: '2026-11-05',
        categoryId: 'groceries',
        amountMinor: 30000,
      }),
      createTransaction({
        id: 'expense-2',
        date: '2026-11-10',
        categoryId: 'transport',
        amountMinor: 10000,
      }),
      createTransaction({
        id: 'expense-3',
        date: '2026-11-15',
        categoryId: 'transport',
        amountMinor: 10000,
      }),
    ]

    expect(calculateCategoryBreakdown(transactions, categories, november, 'expense')).toEqual([
      {
        categoryId: 'groceries',
        categoryName: 'Groceries',
        amountMinor: 30000,
        percentage: 60,
      },
      {
        categoryId: 'transport',
        categoryName: 'Transport',
        amountMinor: 20000,
        percentage: 40,
      },
    ])
  })

  it('groups uncategorized and missing-category transactions together', () => {
    const transactions = [
      createTransaction({
        id: 'uncategorized',
        date: '2026-11-05',
        categoryId: null,
        amountMinor: 10000,
      }),
      createTransaction({
        id: 'missing-category',
        date: '2026-11-10',
        categoryId: 'missing-category',
        amountMinor: 15000,
      }),
    ]

    expect(calculateCategoryBreakdown(transactions, categories, november, 'expense')).toEqual([
      {
        categoryId: null,
        categoryName: 'Uncategorized',
        amountMinor: 25000,
        percentage: 100,
      },
    ])
  })

  it('sorts categories by amount from largest to smallest', () => {
    const transactions = [
      createTransaction({
        id: 'expense-1',
        date: '2026-11-05',
        categoryId: 'transport',
        amountMinor: 10000,
      }),
      createTransaction({
        id: 'expense-2',
        date: '2026-11-10',
        categoryId: 'groceries',
        amountMinor: 30000,
      }),
    ]

    const result = calculateCategoryBreakdown(transactions, categories, november, 'expense')

    expect(result.map((item) => item.categoryName)).toEqual(['Groceries', 'Transport'])
  })

  it('includes only transactions matching the requested type', () => {
    const transactions = [
      createTransaction({
        id: 'expense',
        date: '2026-11-05',
        categoryId: 'groceries',
        amountMinor: 30000,
      }),
      createTransaction({
        id: 'income',
        date: '2026-11-10',
        type: 'income',
        categoryId: 'salary',
        amountMinor: 100000,
      }),
      createTransaction({
        id: 'transfer',
        date: '2026-11-15',
        type: 'transfer',
        amountMinor: 50000,
        destinationAccountId: 'account-2',
      }),
    ]

    const expenses = calculateCategoryBreakdown(transactions, categories, november, 'expense')

    const income = calculateCategoryBreakdown(transactions, categories, november, 'income')

    expect(expenses).toHaveLength(1)
    expect(expenses[0].categoryName).toBe('Groceries')
    expect(expenses[0].amountMinor).toBe(30000)

    expect(income).toHaveLength(1)
    expect(income[0].categoryName).toBe('Salary')
    expect(income[0].amountMinor).toBe(100000)
  })

  it('excludes transactions outside the reporting period', () => {
    const transactions = [
      createTransaction({
        id: 'before',
        date: '2026-10-31',
        categoryId: 'groceries',
      }),
      createTransaction({
        id: 'inside',
        date: '2026-11-15',
        categoryId: 'groceries',
      }),
      createTransaction({
        id: 'after',
        date: '2026-12-01',
        categoryId: 'groceries',
      }),
    ]

    const result = calculateCategoryBreakdown(transactions, categories, november, 'expense')

    expect(result).toHaveLength(1)
    expect(result[0].amountMinor).toBe(10000)
  })

  it('includes transactions on both reporting-period boundaries', () => {
    const transactions = [
      createTransaction({
        id: 'start',
        date: '2026-11-01',
        categoryId: 'groceries',
        amountMinor: 10000,
      }),
      createTransaction({
        id: 'end',
        date: '2026-11-30',
        categoryId: 'transport',
        amountMinor: 20000,
      }),
    ]

    const result = calculateCategoryBreakdown(transactions, categories, november, 'expense')

    expect(result).toHaveLength(2)
    expect(result.reduce((total, item) => total + item.amountMinor, 0)).toBe(30000)
  })

  it('rounds fractional percentages to two decimal places', () => {
    const transactions = [
      createTransaction({
        id: 'expense-1',
        date: '2026-11-05',
        categoryId: 'groceries',
        amountMinor: 1,
      }),
      createTransaction({
        id: 'expense-2',
        date: '2026-11-10',
        categoryId: 'transport',
        amountMinor: 2,
      }),
    ]

    const result = calculateCategoryBreakdown(transactions, categories, november, 'expense')

    expect(result).toEqual([
      {
        categoryId: 'transport',
        categoryName: 'Transport',
        amountMinor: 2,
        percentage: 66.67,
      },
      {
        categoryId: 'groceries',
        categoryName: 'Groceries',
        amountMinor: 1,
        percentage: 33.33,
      },
    ])
  })

  it('preserves insertion order when category amounts are equal', () => {
    const transactions = [
      createTransaction({
        id: 'expense-1',
        date: '2026-11-05',
        categoryId: 'transport',
        amountMinor: 10000,
      }),
      createTransaction({
        id: 'expense-2',
        date: '2026-11-10',
        categoryId: 'groceries',
        amountMinor: 10000,
      }),
    ]

    const result = calculateCategoryBreakdown(transactions, categories, november, 'expense')

    expect(result.map((item) => item.categoryName)).toEqual(['Transport', 'Groceries'])
  })

  it('returns an empty array when there are no matching transactions', () => {
    const result = calculateCategoryBreakdown([], categories, november, 'expense')

    expect(result).toEqual([])
  })

  it('rejects invalid reporting periods', () => {
    expect(() =>
      calculateCategoryBreakdown(
        [],
        categories,
        {
          startDate: '2026-11-30',
          endDate: '2026-11-01',
        },
        'expense',
      ),
    ).toThrow(RangeError)
  })

  it('rejects unsafe category totals', () => {
    const transactions = [
      createTransaction({
        id: 'expense-1',
        date: '2026-11-05',
        categoryId: 'groceries',
        amountMinor: Number.MAX_SAFE_INTEGER,
      }),
      createTransaction({
        id: 'expense-2',
        date: '2026-11-10',
        categoryId: 'groceries',
        amountMinor: Number.MAX_SAFE_INTEGER,
      }),
    ]

    expect(() => calculateCategoryBreakdown(transactions, categories, november, 'expense')).toThrow(
      RangeError,
    )
  })

  it('rejects an unsafe reporting total across different categories', () => {
    const transactions = [
      createTransaction({
        id: 'expense-1',
        date: '2026-11-05',
        categoryId: 'groceries',
        amountMinor: Number.MAX_SAFE_INTEGER,
      }),
      createTransaction({
        id: 'expense-2',
        date: '2026-11-10',
        categoryId: 'transport',
        amountMinor: Number.MAX_SAFE_INTEGER,
      }),
    ]

    expect(() => calculateCategoryBreakdown(transactions, categories, november, 'expense')).toThrow(
      RangeError,
    )
  })
})
