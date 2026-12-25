import { useId, useState } from 'react'

import type { Budget } from '../../domain/budgets/budget.types'
import type { BudgetProgress } from '../../domain/budgets/budget.calculations'
import type { Category } from '../../domain/categories/category.types'
import type { Transaction } from '../../domain/transactions/transaction.types'
import type { CurrencyCode } from '../../domain/money/money.types'
import type { UpdateBudgetInput } from '../../services/budgets/budget.service.types'

import { calculateBudgetProgress } from '../../domain/budgets/budget.calculations'
import { formatMoney } from '../../domain/money/money.utils'

import BudgetEditDialog from './BudgetEditDialog'
import Dialog from '../../components/ui/Dialog'

interface BudgetListProps {
  budgets: Budget[]
  categories: Category[]
  transactions: Transaction[]
  currency: CurrencyCode | null
  onUpdateBudget: (id: string, input: UpdateBudgetInput) => Promise<Budget>
  onDeleteBudget: (id: string) => Promise<void>
}

function formatBudgetPeriod(year: number, month: number): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, month - 1, 1))
}

function getProgressLabel(progress: BudgetProgress): string {
  if (progress.isOverspent) {
    return 'Overspent'
  }

  if (progress.usagePercentage >= 80) {
    return 'Near limit'
  }

  return 'On track'
}

function BudgetList({
  budgets,
  categories,
  transactions,
  currency,
  onUpdateBudget,
  onDeleteBudget,
}: BudgetListProps) {
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null)
  const [editTrigger, setEditTrigger] = useState<HTMLButtonElement | null>(null)
  const [budgetToDelete, setBudgetToDelete] = useState<Budget | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteErrorMessage, setDeleteErrorMessage] = useState<string | null>(null)
  const deleteBudgetHeadingId = useId()
  const [deleteTrigger, setDeleteTrigger] = useState<HTMLButtonElement | null>(null)

  async function handleDeleteBudget() {
    if (budgetToDelete === null || isDeleting) {
      return
    }

    setDeleteErrorMessage(null)
    setIsDeleting(true)

    try {
      await onDeleteBudget(budgetToDelete.id)
      setBudgetToDelete(null)
    } catch (error) {
      setDeleteErrorMessage(
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred while deleting the budget.',
      )
    } finally {
      setIsDeleting(false)
    }
  }
  if (budgets.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-12 dark:border-slate-700 dark:bg-slate-900">
        <div className="py-10 text-center">
          <p className="text-sm font-medium text-gray-900 dark:text-slate-100">No budgets yet.</p>
          <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
            Create a budget to start planning your spending.
          </p>
        </div>
      </div>
    )
  }

  const sortedBudgets = [...budgets].sort(
    (first, second) =>
      second.year - first.year ||
      second.month - first.month ||
      first.categoryId.localeCompare(second.categoryId),
  )

  return (
    <>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Your budgets</h2>

        <ul className="mt-6 divide-y divide-slate-100 dark:divide-slate-800">
          {sortedBudgets.map((budget) => {
            const category = categories.find((item) => item.id === budget.categoryId)
            const progress = calculateBudgetProgress(budget, transactions)
            const progressWidth = Math.min(progress.usagePercentage, 100)
            const period = formatBudgetPeriod(budget.year, budget.month)

            return (
              <li key={budget.id} className="py-5 first:pt-0 last:pb-0">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <h3 className="break-words font-medium text-slate-900 dark:text-slate-100">
                      {category?.name ?? 'Unknown category'}
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{period}</p>

                    <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                      {currency !== null
                        ? formatMoney(budget.limitMinor, currency)
                        : `${(budget.limitMinor / 100).toFixed(2)} (currency not set)`}
                    </p>
                  </div>

                  <div className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:shrink-0">
                    <button
                      type="button"
                      onClick={(event) => {
                        setEditTrigger(event.currentTarget)
                        setEditingBudget(budget)
                      }}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      aria-label={`Edit ${category?.name ?? 'budget'} budget`}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={(event) => {
                        setDeleteErrorMessage(null)
                        setDeleteTrigger(event.currentTarget)
                        setBudgetToDelete(budget)
                      }}
                      disabled={isDeleting}
                      className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950"
                      aria-label={`Delete ${category?.name ?? 'budget'} budget`}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap justify-between gap-2 text-sm">
                  <span className="text-slate-600 dark:text-slate-300">
                    Spent:{' '}
                    {currency !== null
                      ? formatMoney(progress.spentMinor, currency)
                      : (progress.spentMinor / 100).toFixed(2)}
                  </span>
                  <span
                    className={
                      progress.isOverspent
                        ? 'font-medium text-red-700'
                        : 'text-slate-600 dark:text-slate-300'
                    }
                  >
                    {progress.isOverspent ? 'Over budget by: ' : 'Remaining: '}
                    {currency !== null
                      ? formatMoney(Math.abs(progress.remainingMinor), currency)
                      : (Math.abs(progress.remainingMinor) / 100).toFixed(2)}
                  </span>
                </div>

                <div
                  className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
                  role="progressbar"
                  aria-label={`${category?.name ?? 'Budget'} spending progress for ${period}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.min(progress.usagePercentage, 100)}
                >
                  <div
                    className={`h-full rounded-full ${
                      progress.isOverspent
                        ? 'bg-red-600'
                        : progress.usagePercentage >= 80
                          ? 'bg-amber-500'
                          : 'bg-emerald-600'
                    }`}
                    style={{ width: `${progressWidth}%` }}
                  />
                </div>

                <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs">
                  <span
                    className={
                      progress.isOverspent
                        ? 'font-medium text-red-700'
                        : progress.usagePercentage >= 80
                          ? 'font-medium text-amber-700'
                          : 'text-slate-500 dark:text-slate-400'
                    }
                  >
                    {getProgressLabel(progress)}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {progress.usagePercentage.toFixed(1)}% used
                  </span>
                </div>
              </li>
            )
          })}
        </ul>
        {editingBudget !== null && (
          <BudgetEditDialog
            budget={editingBudget}
            category={categories.find((item) => item.id === editingBudget.categoryId)}
            currency={currency}
            onUpdateBudget={onUpdateBudget}
            returnFocusTo={editTrigger}
            onClose={() => setEditingBudget(null)}
          />
        )}
        {budgetToDelete !== null && (
          <Dialog
            titleId={deleteBudgetHeadingId}
            onClose={() => {
              setDeleteErrorMessage(null)
              setBudgetToDelete(null)
            }}
            isBusy={isDeleting}
            closeOnBackdropClick
            returnFocusTo={deleteTrigger}
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-slate-900"
          >
            <h2
              id={deleteBudgetHeadingId}
              className="text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              Delete this budget?
            </h2>

            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              This will permanently delete the budget for{' '}
              {categories.find((item) => item.id === budgetToDelete.categoryId)?.name ??
                'Unknown category'}{' '}
              ({formatBudgetPeriod(budgetToDelete.year, budgetToDelete.month)}). This action cannot
              be undone. Your transactions will not be affected.
            </p>

            {deleteErrorMessage !== null && (
              <p role="alert" className="mt-3 text-sm text-red-600">
                {deleteErrorMessage}
              </p>
            )}

            <div className="mt-5 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setDeleteErrorMessage(null)
                  setBudgetToDelete(null)
                }}
                disabled={isDeleting}
                autoFocus
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => void handleDeleteBudget()}
                disabled={isDeleting}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Confirm delete'}
              </button>
            </div>
          </Dialog>
        )}
      </section>
    </>
  )
}

export default BudgetList
