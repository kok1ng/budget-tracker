import { useCallback, useId, useRef, useState } from 'react'
import { formatMoney } from '../../domain/money/money.utils'
import type { Account } from '../../domain/accounts/account.types'
import type { Transaction } from '../../domain/transactions/transaction.types'
import type {
  CreateTransactionInput,
  UpdateTransactionInput,
} from '../../services/transactions/transaction.service.types'
import type { Category } from '../../domain/categories/category.types'
import { AddMenuButton, AddMenuPanel } from '../../components/ui/AddMenu'

import PageHeader from '../../components/ui/PageHeader'
import TransactionForm from './TransactionForm'
import TransactionEditDialog from './TransactionEditDialog'

import Dialog from '../../components/ui/Dialog'

type TransactionTypeFilter = 'all' | 'income' | 'expense' | 'transfer'

type TransactionSortOrder = 'newest' | 'oldest'

interface TransactionsPageProps {
  transactions: Transaction[]
  accounts: Account[]
  categories: Category[]
  onCreateTransaction: (input: CreateTransactionInput) => Promise<Transaction>
  onUpdateTransaction: (id: string, input: UpdateTransactionInput) => Promise<Transaction>
  onDeleteTransaction: (id: string) => Promise<void>
}

function TransactionsPage({
  transactions,
  accounts,
  categories,
  onCreateTransaction,
  onUpdateTransaction,
  onDeleteTransaction,
}: TransactionsPageProps) {
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)
  const [editTrigger, setEditTrigger] = useState<HTMLButtonElement | null>(null)
  const [deletingTransactionId, setDeletingTransactionId] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [transactionToDelete, setTransactionToDelete] = useState<Transaction | null>(null)
  const [deleteTrigger, setDeleteTrigger] = useState<HTMLButtonElement | null>(null)
  const [typeFilter, setTypeFilter] = useState<TransactionTypeFilter>('all')
  const [accountFilter, setAccountFilter] = useState('all')
  const [sortOrder, setSortOrder] = useState<TransactionSortOrder>('newest')

  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false)
  const [isTransactionFormOpen, setIsTransactionFormOpen] = useState(false)
  const [selectedInitialType, setSelectedInitialType] = useState<'income' | 'expense' | 'transfer'>(
    'expense',
  )

  const addMenuId = useId()
  const addButtonRef = useRef<HTMLButtonElement>(null)

  const activeAccounts = accounts.filter((account) => !account.archivedAt)

  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const addMenuActions = [
    {
      id: 'income',
      label: 'Add income',
      description: 'Record money received.',
      onSelect: () => {
        setSelectedInitialType('income')
        setIsTransactionFormOpen(true)
      },
    },
    {
      id: 'expense',
      label: 'Add expense',
      description: 'Record money spent.',
      onSelect: () => {
        setSelectedInitialType('expense')
        setIsTransactionFormOpen(true)
      },
    },
    {
      id: 'transfer',
      label: 'Add transfer',
      description:
        activeAccounts.length >= 2
          ? 'Move money between accounts.'
          : 'Requires at least two active accounts.',
      disabled: activeAccounts.length < 2,
      onSelect: () => {
        setSelectedInitialType('transfer')
        setIsTransactionFormOpen(true)
      },
    },
  ]

  const handleCloseAddMenu = useCallback(() => {
    setIsAddMenuOpen(false)
  }, [])

  const filteredTransactions = transactions
    .filter((transaction) => {
      return typeFilter === 'all' || transaction.type === typeFilter
    })
    .filter((transaction) => {
      return (
        accountFilter === 'all' ||
        transaction.accountId === accountFilter ||
        transaction.destinationAccountId === accountFilter
      )
    })
    .sort((a, b) => {
      const dateComparison =
        sortOrder === 'newest' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)

      if (dateComparison !== 0) {
        return dateComparison
      }

      return sortOrder === 'newest'
        ? b.createdAt.localeCompare(a.createdAt)
        : a.createdAt.localeCompare(b.createdAt)
    })

  const totalPages = Math.ceil(filteredTransactions.length / pageSize)

  const lastAvailablePage = Math.max(totalPages, 1)
  const effectivePage = Math.min(currentPage, lastAvailablePage)

  const startIndex = (effectivePage - 1) * pageSize
  const endIndex = startIndex + pageSize

  const paginatedTransactions = filteredTransactions.slice(startIndex, endIndex)

  async function handleUpdateTransaction(
    id: string,
    input: UpdateTransactionInput,
  ): Promise<Transaction> {
    const updatedTransaction = await onUpdateTransaction(id, input)

    setEditingTransaction(null)

    return updatedTransaction
  }

  async function handleDeleteTransaction(): Promise<void> {
    if (transactionToDelete === null || deletingTransactionId !== null) {
      return
    }

    setDeletingTransactionId(transactionToDelete.id)
    setDeleteError(null)

    try {
      await onDeleteTransaction(transactionToDelete.id)

      if (editingTransaction?.id === transactionToDelete.id) {
        setEditingTransaction(null)
      }

      setTransactionToDelete(null)
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Failed to delete the transaction.')
    } finally {
      setDeletingTransactionId(null)
    }
  }
  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <PageHeader
        title="Transactions"
        description="Manage your income, expenses, and transfers."
        actions={
          <AddMenuButton
            isOpen={isAddMenuOpen || isTransactionFormOpen}
            onToggle={() => {
              if (isAddMenuOpen || isTransactionFormOpen) {
                setIsAddMenuOpen(false)
                setIsTransactionFormOpen(false)
              } else {
                setIsAddMenuOpen(true)
              }
            }}
            panelId={addMenuId}
            buttonRef={addButtonRef}
          />
        }
        below={
          <AddMenuPanel
            isOpen={isAddMenuOpen}
            onClose={handleCloseAddMenu}
            actions={addMenuActions}
            panelId={addMenuId}
            triggerRef={addButtonRef}
          />
        }
      />

      {isTransactionFormOpen && (
        <TransactionForm
          mode="create"
          initialType={selectedInitialType}
          accounts={accounts}
          categories={categories}
          onCreateTransaction={onCreateTransaction}
          onSuccess={() => setIsTransactionFormOpen(false)}
        />
      )}

      {editingTransaction !== null && (
        <TransactionEditDialog
          key={editingTransaction.id}
          transaction={editingTransaction}
          accounts={accounts}
          categories={categories}
          onUpdateTransaction={handleUpdateTransaction}
          returnFocusTo={editTrigger}
          onClose={() => setEditingTransaction(null)}
        />
      )}

      {transactionToDelete !== null && (
        <Dialog
          titleId="delete-transaction-heading"
          onClose={() => {
            setDeleteError(null)
            setTransactionToDelete(null)
          }}
          isBusy={deletingTransactionId === transactionToDelete.id}
          returnFocusTo={deleteTrigger}
          className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-slate-900"
        >
          <h2
            id="delete-transaction-heading"
            className="text-lg font-semibold text-slate-900 dark:text-slate-100"
          >
            Delete {transactionToDelete.description}?
          </h2>

          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            This action cannot be undone. Are you sure you want to delete this transaction?
          </p>

          {deleteError !== null && (
            <p role="alert" className="mt-3 text-sm text-red-600">
              {deleteError}
            </p>
          )}

          <div className="mt-5 flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                setDeleteError(null)
                setTransactionToDelete(null)
              }}
              disabled={deletingTransactionId === transactionToDelete.id}
              autoFocus
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={() => void handleDeleteTransaction()}
              disabled={deletingTransactionId === transactionToDelete.id}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {deletingTransactionId === transactionToDelete.id ? 'Deleting...' : 'Confirm delete'}
            </button>
          </div>
        </Dialog>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="transaction-type-filter"
              className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Transaction type
            </label>

            <select
              id="transaction-type-filter"
              value={typeFilter}
              onChange={(event) => {
                setTypeFilter(event.target.value as TransactionTypeFilter)
                setCurrentPage(1)
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="all">All types</option>
              <option value="income">Income</option>
              <option value="expense">Expenses</option>
              <option value="transfer">Transfers</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="transaction-account-filter"
              className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Account
            </label>

            <select
              id="transaction-account-filter"
              value={accountFilter}
              onChange={(event) => {
                setAccountFilter(event.target.value)
                setCurrentPage(1)
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="all">All accounts</option>

              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name}
                  {account.archivedAt !== null ? ' (Archived)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="transaction-sort-order"
              className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Sort by date
            </label>

            <select
              id="transaction-sort-order"
              value={sortOrder}
              onChange={(event) => {
                setSortOrder(event.target.value as TransactionSortOrder)
                setCurrentPage(1)
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>
        </div>

        {transactions.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">No transactions yet.</p>
            <p className="mt-1 text-sm text-slate-400">Your transactions will appear here.</p>
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No transactions match your filters.
            </p>
          </div>
        ) : (
          <>
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {paginatedTransactions.map((transaction) => {
                const account = accounts.find((item) => item.id === transaction.accountId)

                const destinationAccount =
                  transaction.type === 'transfer' && transaction.destinationAccountId !== null
                    ? accounts.find((item) => item.id === transaction.destinationAccountId)
                    : undefined

                const isDestinationAccountUnavailable =
                  transaction.type === 'transfer' &&
                  (destinationAccount === undefined || destinationAccount.archivedAt !== null)

                const category =
                  transaction.categoryId === null
                    ? undefined
                    : categories.find((item) => item.id === transaction.categoryId)

                return (
                  <li
                    key={transaction.id}
                    className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="break-words font-medium text-slate-900 dark:text-slate-100">
                        {transaction.description}
                      </p>
                      <p className="break-words text-sm text-slate-500 dark:text-slate-400">
                        {transaction.type === 'transfer' ? (
                          <>
                            {account?.name ?? 'Unknown account'} →{' '}
                            {destinationAccount?.name ?? 'Unknown account'}
                          </>
                        ) : (
                          <>
                            {account?.name ?? 'Unknown account'} · {category?.name ?? 'No category'}
                          </>
                        )}{' '}
                        · {transaction.date}
                      </p>
                    </div>

                    <div className="flex w-full shrink-0 items-center gap-2 sm:w-auto sm:gap-4">
                      <p
                        className={`shrink-0 font-semibold ${
                          transaction.type === 'income'
                            ? 'text-green-600'
                            : transaction.type === 'expense'
                              ? 'text-red-600'
                              : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {transaction.type === 'income'
                          ? '+'
                          : transaction.type === 'expense'
                            ? '−'
                            : ''}
                        {formatMoney(transaction.amountMinor, transaction.currency)}
                      </p>

                      <button
                        type="button"
                        aria-label={`Edit ${transaction.description}`}
                        onClick={(event) => {
                          setEditTrigger(event.currentTarget)
                          setEditingTransaction(transaction)
                        }}
                        disabled={
                          deletingTransactionId === transaction.id ||
                          account === undefined ||
                          account.archivedAt !== null ||
                          isDestinationAccountUnavailable
                        }
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 sm:flex-none"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        aria-label={`Delete ${transaction.description}`}
                        onClick={(event) => {
                          setDeleteError(null)
                          setDeleteTrigger(event.currentTarget)
                          setTransactionToDelete(transaction)
                        }}
                        disabled={deletingTransactionId === transaction.id}
                        className="flex-1 rounded-lg border border-red-300 px-3 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950 sm:flex-none"
                      >
                        {deletingTransactionId === transaction.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>

            <div className="mt-6 flex flex-col gap-4 border-t border-slate-200 pt-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                <label htmlFor="transaction-page-size">Rows per page</label>

                <select
                  id="transaction-page-size"
                  value={pageSize}
                  onChange={(event) => {
                    setPageSize(Number(event.target.value))
                    setCurrentPage(1)
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>

                <span>
                  Showing {startIndex + 1}–{Math.min(endIndex, filteredTransactions.length)} of{' '}
                  {filteredTransactions.length}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <button
                  type="button"
                  onClick={() => setCurrentPage(effectivePage - 1)}
                  disabled={effectivePage <= 1}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Previous
                </button>

                <span className="whitespace-nowrap text-sm text-slate-600 dark:text-slate-300">
                  Page {effectivePage} of {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() => setCurrentPage(effectivePage + 1)}
                  disabled={effectivePage >= totalPages}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default TransactionsPage
