import type { MoneyMinor } from '../../../domain/money/money.types'
import type { Transaction } from '../../../domain/transactions/transaction.types'

import { isValidReportingPeriod, type ReportingPeriod } from './reporting.periods'

export interface ReportingSummary {
  incomeMinor: MoneyMinor
  expensesMinor: MoneyMinor
  netCashFlowMinor: MoneyMinor
  transactionCount: number
}

function addSafeIntegers(total: number, amount: number): number {
  const result = total + amount

  if (!Number.isSafeInteger(result)) {
    throw new RangeError('Reporting total exceeds the safe integer limit')
  }

  return result
}

export function calculateReportingSummary(
  transactions: Transaction[],
  period: ReportingPeriod,
): ReportingSummary {
  if (!isValidReportingPeriod(period)) {
    throw new RangeError('Invalid reporting period')
  }

  const periodTransactions = transactions.filter(
    (transaction) => transaction.date >= period.startDate && transaction.date <= period.endDate,
  )

  let incomeMinor = 0
  let expensesMinor = 0
  let transactionCount = 0

  for (const transaction of periodTransactions) {
    if (transaction.type === 'income') {
      incomeMinor = addSafeIntegers(incomeMinor, transaction.amountMinor)
      transactionCount += 1
    }

    if (transaction.type === 'expense') {
      expensesMinor = addSafeIntegers(expensesMinor, transaction.amountMinor)
      transactionCount += 1
    }
  }

  const netCashFlowMinor = incomeMinor - expensesMinor

  if (!Number.isSafeInteger(netCashFlowMinor)) {
    throw new RangeError('Reporting net cash flow exceeds the safe integer limit')
  }

  return {
    incomeMinor,
    expensesMinor,
    netCashFlowMinor,
    transactionCount,
  }
}
