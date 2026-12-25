import { useState } from 'react'

import Dialog from '../../components/ui/Dialog'

import type { Budget } from '../../domain/budgets/budget.types'
import type { CurrencyCode } from '../../domain/money/money.types'
import type { Category } from '../../domain/categories/category.types'
import type { UpdateBudgetInput } from '../../services/budgets/budget.service.types'

import { parseAmountToMinorUnits } from '../shared/money-input.utils'

interface BudgetEditDialogProps {
  budget: Budget
  category: Category | undefined
  currency: CurrencyCode | null
  onUpdateBudget: (id: string, input: UpdateBudgetInput) => Promise<Budget>
  returnFocusTo?: HTMLButtonElement | null
  onClose: () => void
}

function BudgetEditDialog({
  budget,
  category,
  currency,
  onUpdateBudget,
  returnFocusTo,
  onClose,
}: BudgetEditDialogProps) {
  const [amount, setAmount] = useState((budget.limitMinor / 100).toFixed(2))
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const period = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(budget.year, budget.month - 1, 1))

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage(null)

    const limitMinor = parseAmountToMinorUnits(amount)

    if (limitMinor === null || limitMinor <= 0) {
      setErrorMessage('Enter a valid amount greater than zero.')
      return
    }

    setIsSaving(true)

    try {
      await onUpdateBudget(budget.id, { limitMinor })
      onClose()
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'An unexpected error occurred.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Dialog
      titleId="budget-edit-title"
      onClose={onClose}
      isBusy={isSaving}
      closeOnBackdropClick
      backdropClassName="backdrop:bg-black/40"
      returnFocusTo={returnFocusTo}
      className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900"
    >
      <h2
        id="budget-edit-title"
        className="text-lg font-semibold text-slate-900 dark:text-slate-100"
      >
        Edit budget
      </h2>

      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        {category?.name ?? 'Unknown category'} · {period}
      </p>

      <form onSubmit={(event) => void handleSubmit(event)} className="mt-6 space-y-5">
        <div>
          <label
            htmlFor="budget-edit-amount"
            className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Monthly limit {currency !== null ? `(${currency})` : ''}
          </label>
          <input
            id="budget-edit-amount"
            type="text"
            autoFocus
            inputMode="decimal"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            disabled={isSaving}
            required
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus-visible:border-slate-500 focus-visible:ring-2 focus-visible:ring-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus-visible:ring-slate-700"
          />
        </div>

        {errorMessage !== null && (
          <p role="alert" className="text-sm text-red-700">
            {errorMessage}
          </p>
        )}

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-lg border border-slate-700 bg-slate-700 px-4 py-2 text-sm font-medium text-white hover:bg-slate-600 disabled:opacity-50"
          >
            {isSaving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}

export default BudgetEditDialog
