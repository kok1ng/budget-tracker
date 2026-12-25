import { useCallback, useId, useRef, useState } from 'react'
import type { Account } from '../../domain/accounts/account.types'
import type { Transaction } from '../../domain/transactions/transaction.types'
import { calculateAccountBalance } from '../../domain/accounts/account.calculations'
import { formatMoney } from '../../domain/money/money.utils'
import type { CreateAccountInput } from '../../domain/accounts/account.types'
import type { UpdateAccountInput } from '../../services/accounts/account.service.types'

import PageHeader from '../../components/ui/PageHeader'
import { AddMenuButton, AddMenuPanel } from '../../components/ui/AddMenu'
import AccountForm from './AccountForm'
import AccountEditDialog from './AccountEditDialog'
import Dialog from '../../components/ui/Dialog'

interface AccountsPageProps {
  accounts: Account[]
  transactions: Transaction[]
  onCreateAccount: (input: CreateAccountInput) => Promise<Account>
  onUpdateAccount: (id: string, input: UpdateAccountInput) => Promise<Account>
  onDeleteAccount: (id: string) => Promise<void>
  onArchiveAccount: (id: string) => Promise<Account>
  onRestoreAccount: (id: string) => Promise<Account>
}

function AccountsPage({
  accounts,
  transactions,
  onCreateAccount,
  onUpdateAccount,
  onDeleteAccount,
  onArchiveAccount,
  onRestoreAccount,
}: AccountsPageProps) {
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null)
  const [accountToDelete, setAccountToDelete] = useState<Account | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [editTrigger, setEditTrigger] = useState<HTMLButtonElement | null>(null)
  const [deleteTrigger, setDeleteTrigger] = useState<HTMLButtonElement | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false)
  const [isAccountFormOpen, setIsAccountFormOpen] = useState(false)

  const addMenuId = useId()
  const deleteAccountHeadingId = useId()
  const addButtonRef = useRef<HTMLButtonElement>(null)

  const handleCloseAddMenu = useCallback(() => {
    setIsAddMenuOpen(false)
  }, [])

  const activeAccounts = accounts.filter((account) => account.archivedAt === null)
  const establishedCurrency = accounts[0]?.currency ?? null
  const archivedAccounts = accounts.filter((account) => account.archivedAt !== null)

  async function handleArchiveAccount(id: string) {
    setActionError(null)

    try {
      await onArchiveAccount(id)
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred while archiving the account.',
      )
    }
  }

  async function handleRestoreAccount(id: string) {
    setActionError(null)

    try {
      await onRestoreAccount(id)
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred while restoring the account.',
      )
    }
  }

  async function handleDeleteAccount() {
    if (accountToDelete === null || isDeleting) {
      return
    }

    setActionError(null)
    setIsDeleting(true)

    try {
      await onDeleteAccount(accountToDelete.id)
      setAccountToDelete(null)
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred while deleting the account.',
      )
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <PageHeader
        title="Accounts"
        description="Manage your accounts and track their balances."
        actions={
          <AddMenuButton
            isOpen={isAddMenuOpen || isAccountFormOpen}
            onToggle={() => {
              if (isAddMenuOpen || isAccountFormOpen) {
                setIsAddMenuOpen(false)
                setIsAccountFormOpen(false)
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
            panelId={addMenuId}
            triggerRef={addButtonRef}
            actions={[
              {
                id: 'account',
                label: 'Add account',
                description: 'Create a new financial account.',
                onSelect: () => setIsAccountFormOpen(true),
              },
            ]}
          />
        }
      />

      {isAccountFormOpen && (
        <AccountForm
          establishedCurrency={establishedCurrency}
          onCreateAccount={onCreateAccount}
          onSuccess={() => setIsAccountFormOpen(false)}
        />
      )}

      {actionError !== null && accountToDelete === null && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {actionError}
        </p>
      )}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Active accounts
        </h2>
        {activeAccounts.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No active accounts.
          </p>
        ) : (
          <ul className="mt-6 divide-y divide-slate-100 dark:divide-slate-800">
            {activeAccounts.map((account) => {
              const currentBalance = calculateAccountBalance(account, transactions)
              const canArchive = currentBalance === 0

              return (
                <li
                  key={account.id}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="break-words font-medium text-slate-900 dark:text-slate-100">
                      {account.name}
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {account.type.replace('_', ' ')}
                    </p>
                    <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                      {formatMoney(currentBalance, account.currency)}
                    </p>
                    {!canArchive && (
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Transfer the remaining balance before archiving this account.
                      </p>
                    )}
                  </div>

                  <div className="grid w-full grid-cols-3 gap-2 sm:w-auto sm:shrink-0">
                    <button
                      type="button"
                      aria-label={`Edit ${account.name}`}
                      onClick={(event) => {
                        setEditTrigger(event.currentTarget)
                        setSelectedAccount(account)
                      }}
                      className="rounded-lg border border-slate-300 px-2 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 sm:px-3 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      aria-label={`Archive ${account.name}`}
                      onClick={() => void handleArchiveAccount(account.id)}
                      disabled={!canArchive}
                      title={
                        canArchive
                          ? 'Archive account'
                          : 'Transfer the remaining balance before archiving.'
                      }
                      className="rounded-lg border border-slate-300 px-2 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:px-3 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      Archive
                    </button>

                    <button
                      type="button"
                      aria-label={`Delete ${account.name}`}
                      onClick={(event) => {
                        setActionError(null)
                        setDeleteTrigger(event.currentTarget)
                        setAccountToDelete(account)
                      }}
                      className="rounded-lg border border-red-200 px-2 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50 sm:px-3 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Archived accounts
        </h2>
        {archivedAccounts.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No archived accounts.
          </p>
        ) : (
          <ul className="mt-6 divide-y divide-slate-100 dark:divide-slate-800">
            {archivedAccounts.map((account) => {
              const currentBalance = calculateAccountBalance(account, transactions)

              return (
                <li
                  key={account.id}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="break-words font-medium text-slate-900 dark:text-slate-100">
                      {account.name}
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {account.type.replace('_', ' ')} · Archived
                    </p>
                    <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                      {formatMoney(currentBalance, account.currency)}
                    </p>
                  </div>

                  <div className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleRestoreAccount(account.id)}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      Restore
                    </button>

                    <button
                      type="button"
                      aria-label={`Delete ${account.name}`}
                      onClick={(event) => {
                        setActionError(null)
                        setDeleteTrigger(event.currentTarget)
                        setAccountToDelete(account)
                      }}
                      className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {accountToDelete !== null && (
        <Dialog
          titleId={deleteAccountHeadingId}
          onClose={() => {
            setActionError(null)
            setAccountToDelete(null)
          }}
          isBusy={isDeleting}
          closeOnBackdropClick
          returnFocusTo={deleteTrigger}
          className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-slate-900"
        >
          <h2
            id={deleteAccountHeadingId}
            className="text-lg font-semibold text-slate-900 dark:text-slate-100"
          >
            Delete {accountToDelete.name}?
          </h2>

          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            This action cannot be undone. Accounts with existing transactions cannot be deleted.
          </p>

          {actionError !== null && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {actionError}
            </p>
          )}

          <div className="mt-5 flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                setActionError(null)
                setAccountToDelete(null)
              }}
              disabled={isDeleting}
              autoFocus
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={() => void handleDeleteAccount()}
              disabled={isDeleting}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isDeleting ? 'Deleting...' : 'Confirm delete'}
            </button>
          </div>
        </Dialog>
      )}

      {selectedAccount !== null && (
        <AccountEditDialog
          key={selectedAccount.id}
          account={selectedAccount}
          openingBalanceEditable={
            !transactions.some(
              (transaction) =>
                transaction.accountId === selectedAccount.id ||
                transaction.destinationAccountId === selectedAccount.id,
            )
          }
          returnFocusTo={editTrigger}
          onUpdateAccount={onUpdateAccount}
          onClose={() => setSelectedAccount(null)}
        />
      )}
    </div>
  )
}

export default AccountsPage
