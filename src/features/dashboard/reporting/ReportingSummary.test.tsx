import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ReportingSummary } from './ReportingSummary'
import type { ReportingReport } from './reporting.report'

const reportWithoutComparison: ReportingReport = {
  period: {
    startDate: '2026-11-01',
    endDate: '2026-11-13',
  },
  summary: {
    incomeMinor: 250000,
    expensesMinor: 85000,
    netCashFlowMinor: 165000,
    transactionCount: 8,
  },
  comparison: null,
}

const reportWithComparison: ReportingReport = {
  period: {
    startDate: '2026-10-01',
    endDate: '2026-10-31',
  },
  summary: {
    incomeMinor: 250000,
    expensesMinor: 85000,
    netCashFlowMinor: 165000,
    transactionCount: 8,
  },
  comparison: {
    current: reportWithoutComparison.summary,
    previous: {
      incomeMinor: 200000,
      expensesMinor: 60000,
      netCashFlowMinor: 140000,
      transactionCount: 6,
    },
    income: {
      currentMinor: 250000,
      previousMinor: 200000,
      differenceMinor: 50000,
      percentageChange: 25,
    },
    expenses: {
      currentMinor: 85000,
      previousMinor: 60000,
      differenceMinor: 25000,
      percentageChange: 41.6667,
    },
    netCashFlow: {
      currentMinor: 165000,
      previousMinor: 140000,
      differenceMinor: 25000,
      percentageChange: 17.8571,
    },
  },
}

describe('ReportingSummary', () => {
  it('displays income, expenses, and net cash flow', () => {
    render(<ReportingSummary report={reportWithoutComparison} currency="USD" />)

    expect(screen.getByText('Income')).toBeInTheDocument()
    expect(screen.getByText('Expenses')).toBeInTheDocument()
    expect(screen.getByText('Net cash flow')).toBeInTheDocument()

    expect(screen.getByText('$2,500.00')).toBeInTheDocument()
    expect(screen.getByText('$850.00')).toBeInTheDocument()
    expect(screen.getByText('$1,650.00')).toBeInTheDocument()
  })

  it('does not display comparisons when comparison is null', () => {
    render(<ReportingSummary report={reportWithoutComparison} currency="USD" />)

    expect(screen.queryByText(/Previous month:/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Change:/)).not.toBeInTheDocument()
  })

  it('displays previous-period values and differences', () => {
    render(<ReportingSummary report={reportWithComparison} currency="USD" />)

    expect(screen.getAllByText('Previous month: $2,000.00')).toHaveLength(1)
    expect(screen.getAllByText('Previous month: $600.00')).toHaveLength(1)
    expect(screen.getAllByText('Previous month: $1,400.00')).toHaveLength(1)

    expect(screen.getByText('Difference: +$500.00')).toBeInTheDocument()
    expect(screen.getAllByText('Difference: +$250.00')).toHaveLength(2)
  })

  it('displays percentage changes to one decimal place', () => {
    render(<ReportingSummary report={reportWithComparison} currency="USD" />)

    expect(screen.getByText('Change: +25.0%')).toBeInTheDocument()
    expect(screen.getByText('Change: +41.7%')).toBeInTheDocument()
    expect(screen.getByText('Change: +17.9%')).toBeInTheDocument()
  })

  it('displays unavailable percentage changes when the previous value is zero', () => {
    const report: ReportingReport = {
      ...reportWithComparison,
      comparison: {
        ...reportWithComparison.comparison!,
        income: {
          currentMinor: 50000,
          previousMinor: 0,
          differenceMinor: 50000,
          percentageChange: null,
        },
      },
    }

    render(<ReportingSummary report={report} currency="USD" />)

    expect(screen.getByText('Change: Not available')).toBeInTheDocument()
  })

  it('formats amounts without a currency when currency is null', () => {
    render(<ReportingSummary report={reportWithoutComparison} currency={null} />)

    expect(screen.getByText('2500.00')).toBeInTheDocument()
    expect(screen.getByText('850.00')).toBeInTheDocument()
    expect(screen.getByText('1650.00')).toBeInTheDocument()
  })
})
