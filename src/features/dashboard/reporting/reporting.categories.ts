import type { Category } from '../../../domain/categories/category.types'
import type { MoneyMinor } from '../../../domain/money/money.types'
import type { Transaction } from '../../../domain/transactions/transaction.types'

import { isValidReportingPeriod, type ReportingPeriod } from './reporting.periods'

export interface CategoryBreakdownItem {
  categoryId: string | null
  categoryName: string
  amountMinor: MoneyMinor
  percentage: number
}

export function calculateCategoryBreakdown(
  transactions: Transaction[],
  categories: Category[],
  period: ReportingPeriod,
  type: 'income' | 'expense',
): CategoryBreakdownItem[] {
  if (!isValidReportingPeriod(period)) {
    throw new RangeError('Invalid reporting period')
  }

  const categoryMap = new Map(categories.map((category) => [category.id, category]))

  const breakdownMap = new Map<string, CategoryBreakdownItem>()

  let totalMinor = 0

  for (const transaction of transactions) {
    if (
      transaction.type !== type ||
      transaction.date < period.startDate ||
      transaction.date > period.endDate
    ) {
      continue
    }

    const category = transaction.categoryId ? categoryMap.get(transaction.categoryId) : undefined

    const categoryId = category ? category.id : null
    const categoryName = category?.name ?? 'Uncategorized'
    const mapKey = categoryId ?? 'uncategorized'

    const existingItem = breakdownMap.get(mapKey)
    const previousAmount = existingItem?.amountMinor ?? 0
    const amountMinor = previousAmount + transaction.amountMinor

    if (!Number.isSafeInteger(amountMinor)) {
      throw new RangeError('Category total exceeds the safe integer limit')
    }

    breakdownMap.set(mapKey, {
      categoryId,
      categoryName,
      amountMinor,
      percentage: 0,
    })

    totalMinor += transaction.amountMinor

    if (!Number.isSafeInteger(totalMinor)) {
      throw new RangeError('Reporting total exceeds the safe integer limit')
    }
  }

  if (totalMinor === 0) {
    return []
  }

  return Array.from(breakdownMap.values())
    .map((item) => ({
      ...item,
      percentage: Math.round((item.amountMinor / totalMinor) * 10000) / 100,
    }))
    .sort((a, b) => b.amountMinor - a.amountMinor)
}
