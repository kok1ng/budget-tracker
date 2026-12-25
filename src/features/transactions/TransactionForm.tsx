import { useState, type FormEvent } from 'react'

import type { Account } from '../../domain/accounts/account.types'
import type { Transaction } from '../../domain/transactions/transaction.types'
import type { Category } from '../../domain/categories/category.types'
import { parseAmountToMinorUnits } from '../shared/money-input.utils'
import { getLocalDateString } from '../shared/date.utils'
import type {
  CreateTransactionInput,
  UpdateTransactionInput,
} from '../../services/transactions/transaction.service.types'

interface TransactionFormCommonProps {
  accounts: Account[]
  categories: Category[]
}

type TransactionFormProps = TransactionFormCommonProps &
  (
    | {
        mode: 'create'
        initialType?: FormTransactionType
        onCreateTransaction: (input: CreateTransactionInput) => Promise<Transaction>
        onSuccess?: () => void
      }
    | {
        mode: 'edit'
        transaction: Transaction
        onUpdateTransaction: (id: string, input: UpdateTransactionInput) => Promise<Transaction>
        onCancelEdit: () => void
        onSavingChange?: (isSaving: boolean) => void
      }
  )

type FormTransactionType = 'income' | 'expense' | 'transfer'

function formatMinorUnitsForInput(amountMinor: number): string {
  const wholeUnits = Math.floor(amountMinor / 100)
  const fractionalUnits = String(amountMinor % 100).padStart(2, '0')

  return `${wholeUnits}.${fractionalUnits}`
}

function TransactionForm(props: TransactionFormProps) {
  const { accounts, categories } = props
  const activeAccounts = accounts.filter((account) => account.archivedAt === null)

  const [type, setType] = useState<FormTransactionType>(
    props.mode === 'edit' ? props.transaction.type : (props.initialType ?? 'expense'),
  )

  const [amount, setAmount] = useState(
    props.mode === 'edit' ? formatMinorUnitsForInput(props.transaction.amountMinor) : '',
  )

  const [description, setDescription] = useState(
    props.mode === 'edit' ? props.transaction.description : '',
  )

  const [accountId, setAccountId] = useState(
    props.mode === 'edit' ? props.transaction.accountId : (activeAccounts[0]?.id ?? ''),
  )

  const [categoryId, setCategoryId] = useState(
    props.mode === 'edit' ? (props.transaction.categoryId ?? '') : '',
  )

  const [destinationAccountId, setDestinationAccountId] = useState(() => {
    if (props.mode === 'edit' && props.transaction.type === 'transfer') {
      return props.transaction.destinationAccountId ?? ''
    }

    return activeAccounts.find((account) => account.id !== accountId)?.id ?? ''
  })

  const [date, setDate] = useState(
    props.mode === 'edit' ? props.transaction.date : getLocalDateString(),
  )

  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const destinationAccounts = activeAccounts.filter((account) => account.id !== accountId)
  const availableCategories = categories.filter((category) => category.type === type)
  const fieldIdPrefix = props.mode === 'create' ? 'transaction' : 'edit-transaction'

  if (activeAccounts.length === 0) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2
          id={props.mode === 'edit' ? 'edit-transaction-title' : undefined}
          className="text-lg font-semibold text-slate-900 dark:text-slate-100"
        >
          No active accounts
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          You need an active account before you can create a transaction. Visit the Accounts page to
          create one.
        </p>
      </section>
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setErrorMessage(null)
    setSuccessMessage(null)

    const amountMinor = parseAmountToMinorUnits(amount)

    if (amountMinor === null) {
      setErrorMessage('Enter a valid amount.')
      return
    }

    if (amountMinor <= 0) {
      setErrorMessage('Amount must be greater than zero.')
      return
    }

    if (!activeAccounts.some((account) => account.id === accountId)) {
      setErrorMessage('Please select an active account.')
      return
    }

    if (type === 'transfer') {
      if (activeAccounts.length < 2) {
        setErrorMessage('A transfer requires at least two active accounts.')
        return
      }

      if (!destinationAccounts.some((account) => account.id === destinationAccountId)) {
        setErrorMessage('Please select a different active destination account.')
        return
      }
    }

    setIsSaving(true)

    if (props.mode === 'edit') {
      props.onSavingChange?.(true)
    }

    try {
      const commonInput = {
        amountMinor,
        description: description.trim(),
        accountId,
        date,
      }

      const input: CreateTransactionInput | UpdateTransactionInput =
        type === 'transfer'
          ? {
              ...commonInput,
              type: 'transfer',
              destinationAccountId,
            }
          : {
              ...commonInput,
              type,
              categoryId: categoryId === '' ? null : categoryId,
            }

      if (props.mode === 'create') {
        await props.onCreateTransaction(input)
        props.onSuccess?.()
      } else {
        await props.onUpdateTransaction(props.transaction.id, input)
        setSuccessMessage('Transaction updated successfully.')
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred while creating the transaction.',
      )
    } finally {
      setIsSaving(false)

      if (props.mode === 'edit') {
        props.onSavingChange?.(false)
      }
    }
  }

  const inputClassName =
    'mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus-visible:border-slate-500 focus-visible:ring-2 focus-visible:ring-slate-200 disabled:cursor-not-allowed disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus-visible:ring-slate-700 dark:disabled:bg-slate-800 dark:disabled:text-slate-100'
  return (
    <section
      className={
        props.mode === 'create'
          ? 'rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm'
          : ''
      }
    >
      <h2
        id={props.mode === 'edit' ? 'edit-transaction-title' : undefined}
        className="text-lg font-semibold text-slate-900 dark:text-slate-100"
      >
        {props.mode === 'create' ? 'Add transaction' : 'Edit transaction'}
      </h2>

      <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
        <div>
          <label
            htmlFor={`${fieldIdPrefix}-type`}
            className="block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Transaction type
          </label>
          <select
            id={`${fieldIdPrefix}-type`}
            className={inputClassName}
            value={type}
            onChange={(event) => {
              const nextType = event.target.value as FormTransactionType

              setType(nextType)
              setCategoryId('')
            }}
            disabled={isSaving}
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
            <option value="transfer" disabled={activeAccounts.length < 2}>
              Transfer
            </option>
          </select>
        </div>

        <div>
          <label
            htmlFor={`${fieldIdPrefix}-amount`}
            className="block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Amount
          </label>
          <input
            id={`${fieldIdPrefix}-amount`}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            autoFocus={props.mode === 'edit'}
            placeholder="e.g. 125.50"
            className={inputClassName}
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            required
            disabled={isSaving}
          />
          <p className="mt-1 text-xs text-slate-500">Use a period as the decimal separator.</p>
        </div>

        <div>
          <label
            htmlFor={`${fieldIdPrefix}-description`}
            className="block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Description
          </label>
          <input
            id={`${fieldIdPrefix}-description`}
            type="text"
            className={inputClassName}
            placeholder="e.g. Groceries"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            required
            disabled={isSaving}
          />
        </div>

        {type !== 'transfer' && (
          <div>
            <label
              htmlFor={`${fieldIdPrefix}-category`}
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Category (optional)
            </label>

            <select
              id={`${fieldIdPrefix}-category`}
              className={inputClassName}
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              disabled={isSaving}
            >
              <option value="">No category</option>

              {availableCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            {availableCategories.length === 0 && (
              <p className="mt-1 text-xs text-slate-500">
                No {type} categories available. You can create categories on the Categories page.
              </p>
            )}
          </div>
        )}

        <div>
          <label
            htmlFor={`${fieldIdPrefix}-account`}
            className="block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            {type === 'transfer' ? 'From account' : 'Account'}
          </label>
          <select
            id={`${fieldIdPrefix}-account`}
            className={inputClassName}
            value={accountId}
            onChange={(event) => {
              const nextAccountId = event.target.value
              setAccountId(nextAccountId)

              if (nextAccountId === destinationAccountId) {
                setDestinationAccountId(
                  activeAccounts.find((account) => account.id !== nextAccountId)?.id ?? '',
                )
              }
            }}
            required
            disabled={isSaving}
          >
            {activeAccounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.name}
              </option>
            ))}
          </select>
        </div>

        {type === 'transfer' && (
          <div>
            <label
              htmlFor={`${fieldIdPrefix}-destination-account`}
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              To account
            </label>

            <select
              id={`${fieldIdPrefix}-destination-account`}
              className={inputClassName}
              value={destinationAccountId}
              onChange={(event) => setDestinationAccountId(event.target.value)}
              required
              disabled={isSaving}
            >
              {destinationAccounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label
            htmlFor={`${fieldIdPrefix}-date`}
            className="block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Date
          </label>
          <input
            id={`${fieldIdPrefix}-date`}
            type="date"
            className={inputClassName}
            value={date}
            onChange={(event) => setDate(event.target.value)}
            required
            disabled={isSaving}
          />
        </div>

        {errorMessage !== null && (
          <p role="alert" className="text-sm text-red-600">
            {errorMessage}
          </p>
        )}

        {successMessage !== null && (
          <p role="status" className="text-sm text-green-700">
            {successMessage}
          </p>
        )}

        <div className="flex justify-end gap-3">
          {props.mode === 'edit' && (
            <button
              type="button"
              onClick={props.onCancelEdit}
              disabled={isSaving}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
          )}

          <button
            type="submit"
            disabled={isSaving}
            className="rounded-lg border border-slate-900 bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-700 dark:hover:border-slate-600 dark:hover:bg-slate-600"
          >
            {isSaving ? 'Saving...' : props.mode === 'create' ? 'Add transaction' : 'Save changes'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default TransactionForm
