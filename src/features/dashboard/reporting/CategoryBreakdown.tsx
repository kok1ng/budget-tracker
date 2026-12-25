import type { CurrencyCode } from '../../../domain/money/money.types'
import { formatMoney } from '../../../domain/money/money.utils'
import Card from '../../../components/ui/Card'
import type { CategoryBreakdownItem } from './reporting.categories'

interface CategoryBreakdownProps {
  title: string
  items: CategoryBreakdownItem[]
  currency: CurrencyCode | null
}

function formatAmount(amountMinor: number, currency: CurrencyCode | null): string {
  return currency === null ? (amountMinor / 100).toFixed(2) : formatMoney(amountMinor, currency)
}

export function CategoryBreakdown({ title, items, currency }: CategoryBreakdownProps) {
  return (
    <Card>
      <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h2>

      {items.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
          No transactions in this period.
        </p>
      ) : (
        <ul className="mt-4 space-y-4">
          {items.map((item) => {
            const barWidth = Math.min(100, Math.max(0, item.percentage))

            return (
              <li key={item.categoryId ?? 'uncategorized'}>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                    {item.categoryName}
                  </span>

                  <span className="shrink-0 text-sm text-slate-900 dark:text-slate-100">
                    {formatAmount(item.amountMinor, currency)}
                  </span>
                </div>

                <div className="mt-2 flex items-center gap-3">
                  <div
                    className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700"
                    role="progressbar"
                    aria-label={`${item.categoryName} percentage`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={item.percentage}
                  >
                    <div
                      className="h-full rounded-full bg-blue-600"
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>

                  <span className="w-14 shrink-0 text-right text-xs text-slate-500 dark:text-slate-400">
                    {item.percentage.toFixed(2)}%
                  </span>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
