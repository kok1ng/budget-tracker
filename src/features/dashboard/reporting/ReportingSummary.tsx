import type { CurrencyCode } from '../../../domain/money/money.types'
import { formatMoney } from '../../../domain/money/money.utils'
import Card from '../../../components/ui/Card'
import type { ReportingMetricComparison } from './reporting.comparison'
import type { ReportingReport } from './reporting.report'

interface ReportingSummaryProps {
  report: ReportingReport
  currency: CurrencyCode | null
}

function formatAmount(amountMinor: number, currency: CurrencyCode | null): string {
  return currency === null ? (amountMinor / 100).toFixed(2) : formatMoney(amountMinor, currency)
}

function formatDifference(amountMinor: number, currency: CurrencyCode | null): string {
  const sign = amountMinor > 0 ? '+' : amountMinor < 0 ? '−' : ''
  const amount = formatAmount(Math.abs(amountMinor), currency)

  return `${sign}${amount}`
}

function ComparisonDetails({
  comparison,
  currency,
}: {
  comparison: ReportingMetricComparison
  currency: CurrencyCode | null
}) {
  const percentage =
    comparison.percentageChange === null
      ? 'Not available'
      : `${comparison.percentageChange > 0 ? '+' : ''}${comparison.percentageChange.toFixed(1)}%`

  return (
    <div className="mt-3 border-t border-slate-100 pt-3 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
      <p>Previous month: {formatAmount(comparison.previousMinor, currency)}</p>
      <p>Difference: {formatDifference(comparison.differenceMinor, currency)}</p>
      <p>Change: {percentage}</p>
    </div>
  )
}

export function ReportingSummary({ report, currency }: ReportingSummaryProps) {
  const { summary, comparison } = report

  const metrics = [
    {
      title: 'Income',
      amount: summary.incomeMinor,
      comparison: comparison?.income,
    },
    {
      title: 'Expenses',
      amount: summary.expensesMinor,
      comparison: comparison?.expenses,
    },
    {
      title: 'Net cash flow',
      amount: summary.netCashFlowMinor,
      comparison: comparison?.netCashFlow,
    },
  ]

  return (
    <section aria-label="Reporting summary">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {metrics.map((metric) => (
          <Card key={metric.title}>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{metric.title}</p>

            <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">
              {formatAmount(metric.amount, currency)}
            </p>

            {metric.comparison && (
              <ComparisonDetails comparison={metric.comparison} currency={currency} />
            )}
          </Card>
        ))}
      </div>
    </section>
  )
}
