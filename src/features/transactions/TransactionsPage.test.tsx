import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { Account } from '../../domain/accounts/account.types'
import type { Transaction } from '../../domain/transactions/transaction.types'
import type { Category } from '../../domain/categories/category.types'

import TransactionsPage from './TransactionsPage'

afterEach(() => {
  vi.restoreAllMocks()
})

const testAccount: Account = {
  id: 'account-1',
  name: 'Visa card',
  type: 'debit_card',
  currency: 'USD',
  openingBalanceMinor: 100000,
  createdAt: '2026-11-09T10:00:00.000Z',
  updatedAt: '2026-11-09T10:00:00.000Z',
  archivedAt: null,
}

const secondTestAccount: Account = {
  ...testAccount,
  id: 'account-2',
  name: 'Savings account',
}

const testCategory: Category = {
  id: 'category-1',
  name: 'Food & groceries',
  type: 'expense',
  createdAt: '2026-11-09T10:00:00.000Z',
  updatedAt: '2026-11-09T10:00:00.000Z',
}

const archivedAccount: Account = {
  ...testAccount,
  id: 'account-archived',
  name: 'Archived card',
  archivedAt: '2026-11-08T10:00:00.000Z',
}

const testExpense: Transaction = {
  id: 'transaction-1',
  type: 'expense',
  amountMinor: 10000,
  currency: 'USD',
  description: 'Groceries',
  categoryId: null,
  accountId: 'account-1',
  destinationAccountId: null,
  date: '2026-11-09',
  createdAt: '2026-11-09T10:00:00.000Z',
  updatedAt: '2026-11-09T10:00:00.000Z',
}

const testTransfer: Transaction = {
  id: 'transaction-transfer',
  type: 'transfer',
  amountMinor: 5000,
  currency: 'USD',
  description: 'Savings transfer',
  categoryId: null,
  accountId: 'account-1',
  destinationAccountId: 'account-2',
  date: '2026-11-09',
  createdAt: '2026-11-09T10:00:00.000Z',
  updatedAt: '2026-11-09T10:00:00.000Z',
}

const createTestTransactions = (count: number, incomeCount = 0): Transaction[] =>
  Array.from({ length: count }, (_, index) => ({
    ...testExpense,
    id: `transaction-${index + 1}`,
    description: `Transaction ${index + 1}`,
    type: index < incomeCount ? 'income' : 'expense',
  }))

describe('TransactionsPage', () => {
  it('shows the Add button without displaying the creation form initially', () => {
    render(
      <TransactionsPage
        transactions={[]}
        accounts={[testAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument()
    expect(screen.queryByLabelText('transaction-type')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Add transaction' })).not.toBeInTheDocument()
  })

  it('opens the Add menu with all transaction actions', () => {
    render(
      <TransactionsPage
        transactions={[]}
        accounts={[testAccount, secondTestAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(screen.getByRole('button', { name: /Add income/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Add expense/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Add transfer/ })).toBeInTheDocument()
  })

  it.each([
    { action: 'Add income', type: 'income' },
    { action: 'Add expense', type: 'expense' },
    { action: 'Add transfer', type: 'transfer' },
  ] as const)('opens the $type form when $action is selected', ({ action, type }) => {
    render(
      <TransactionsPage
        transactions={[]}
        accounts={[testAccount, secondTestAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Add' }))
    fireEvent.click(screen.getByRole('button', { name: new RegExp(action) }))

    const transactionForm = screen.getByRole('button', { name: 'Add transaction' }).closest('form')

    expect(transactionForm).not.toBeNull()

    expect(within(transactionForm!).getByLabelText('Transaction type')).toHaveValue(type)
    expect(screen.queryByRole('button', { name: new RegExp(action) })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument()
  })

  it('disables the transfer action when fewer than two active accounts exist', () => {
    render(
      <TransactionsPage
        transactions={[]}
        accounts={[testAccount, archivedAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(screen.getByRole('button', { name: /Add transfer/ })).toBeDisabled()
  })

  it('closes the creation form when the Add button is clicked', () => {
    render(
      <TransactionsPage
        transactions={[]}
        accounts={[testAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Add' }))
    fireEvent.click(screen.getByRole('button', { name: /Add expense/ }))

    const transactionForm = screen.getByRole('button', { name: 'Add transaction' }).closest('form')

    expect(transactionForm).not.toBeNull()

    expect(within(transactionForm!).getByLabelText('Transaction type')).toHaveValue('expense')

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))

    expect(screen.queryByRole('button', { name: 'Add transaction' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument()
  })

  it('displays an expense with the correct formatted amount and minus sign', () => {
    render(
      <TransactionsPage
        transactions={[testExpense]}
        accounts={[testAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    expect(screen.getByText('Groceries')).toBeInTheDocument()
    expect(screen.getByRole('listitem')).toHaveTextContent('Visa card')
    expect(screen.getByText('−$100.00')).toBeInTheDocument()
  })

  it('displays the category name for a categorized transaction', () => {
    const categorizedExpense: Transaction = {
      ...testExpense,
      categoryId: testCategory.id,
    }

    render(
      <TransactionsPage
        transactions={[categorizedExpense]}
        accounts={[testAccount]}
        categories={[testCategory]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    expect(screen.getByRole('listitem')).toHaveTextContent('Food & groceries')
  })

  it('displays an income with the correct formatted amount and plus sign', () => {
    const testIncome: Transaction = {
      ...testExpense,
      id: 'transaction-2',
      type: 'income',
      amountMinor: 250000,
      description: 'Salary',
    }

    render(
      <TransactionsPage
        transactions={[testIncome]}
        accounts={[testAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    expect(screen.getByText('Salary')).toBeInTheDocument()
    expect(screen.getByText('+$2,500.00')).toBeInTheDocument()
  })

  it('displays an empty-state message when there are no transactions', () => {
    render(
      <TransactionsPage
        transactions={[]}
        accounts={[testAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    expect(screen.getByText('No transactions yet.')).toBeInTheDocument()
    expect(screen.getByText('Your transactions will appear here.')).toBeInTheDocument()
  })

  it('opens the edit dialog with the selected transaction values', () => {
    render(
      <TransactionsPage
        transactions={[testExpense]}
        accounts={[testAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn().mockResolvedValue(testExpense)}
        onDeleteTransaction={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: /^Edit/ }))

    const dialog = screen.getByRole('dialog')

    expect(dialog).toBeInTheDocument()
    expect(within(dialog).getByRole('heading', { name: 'Edit transaction' })).toBeInTheDocument()

    expect(
      within(dialog).getByLabelText('Transaction type', {
        selector: '#edit-transaction-type',
      }),
    ).toHaveValue('expense')

    expect(
      within(dialog).getByLabelText('Amount', {
        selector: '#edit-transaction-amount',
      }),
    ).toHaveValue('100.00')

    expect(
      within(dialog).getByLabelText('Description', {
        selector: '#edit-transaction-description',
      }),
    ).toHaveValue('Groceries')

    expect(
      within(dialog).getByLabelText('Account', {
        selector: '#edit-transaction-account',
      }),
    ).toHaveValue('account-1')

    expect(
      within(dialog).getByLabelText('Date', {
        selector: '#edit-transaction-date',
      }),
    ).toHaveValue('2026-11-09')
  })

  it('updates the selected transaction and closes the edit dialog', async () => {
    const onUpdateTransaction = vi.fn().mockResolvedValue({
      ...testExpense,
      description: 'Updated groceries',
    })

    render(
      <TransactionsPage
        transactions={[testExpense]}
        accounts={[testAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={onUpdateTransaction}
        onDeleteTransaction={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: /^Edit/ }))

    const dialog = screen.getByRole('dialog')

    fireEvent.change(
      within(dialog).getByLabelText('Description', {
        selector: '#edit-transaction-description',
      }),
      {
        target: { value: 'Updated groceries' },
      },
    )

    const form = within(dialog).getByRole('button', { name: 'Save changes' }).closest('form')

    if (!form) {
      throw new Error('Edit transaction form was not found.')
    }

    fireEvent.submit(form)

    await waitFor(() => {
      expect(onUpdateTransaction).toHaveBeenCalledWith('transaction-1', {
        type: 'expense',
        amountMinor: 10000,
        description: 'Updated groceries',
        categoryId: null,
        accountId: 'account-1',
        date: '2026-11-09',
      })
    })

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })

  it('keeps the edit dialog open and preserves values when updating fails', async () => {
    const onUpdateTransaction = vi.fn().mockRejectedValue(new Error('Insufficient balance'))

    render(
      <TransactionsPage
        transactions={[testExpense]}
        accounts={[testAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={onUpdateTransaction}
        onDeleteTransaction={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: /^Edit/ }))

    const dialog = screen.getByRole('dialog')

    const descriptionInput = within(dialog).getByLabelText('Description', {
      selector: '#edit-transaction-description',
    })

    fireEvent.change(descriptionInput, {
      target: { value: 'Updated groceries' },
    })

    const form = within(dialog).getByRole('button', { name: 'Save changes' }).closest('form')

    if (!form) {
      throw new Error('Edit transaction form was not found.')
    }

    fireEvent.submit(form)

    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Insufficient balance')

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(descriptionInput).toHaveValue('Updated groceries')

    expect(onUpdateTransaction).toHaveBeenCalledWith('transaction-1', {
      type: 'expense',
      amountMinor: 10000,
      description: 'Updated groceries',
      categoryId: null,
      accountId: 'account-1',
      date: '2026-11-09',
    })
  })

  it('cancels editing without calling the update callback', () => {
    const onUpdateTransaction = vi.fn()

    render(
      <TransactionsPage
        transactions={[testExpense]}
        accounts={[testAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={onUpdateTransaction}
        onDeleteTransaction={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: /^Edit/ }))

    expect(screen.getByRole('dialog')).toBeInTheDocument()

    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancel' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onUpdateTransaction).not.toHaveBeenCalled()
  })

  it('disables editing transactions belonging to archived accounts', () => {
    const archivedExpense: Transaction = {
      ...testExpense,
      accountId: archivedAccount.id,
    }

    render(
      <TransactionsPage
        transactions={[archivedExpense]}
        accounts={[archivedAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    expect(screen.getByRole('button', { name: /^Edit/ })).toBeDisabled()
  })

  it('deletes a transaction after confirmation', async () => {
    const onDeleteTransaction = vi.fn().mockResolvedValue(undefined)

    render(
      <TransactionsPage
        transactions={[testExpense]}
        accounts={[testAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={onDeleteTransaction}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: /^Delete/ }))

    expect(screen.getByRole('heading', { name: 'Delete Groceries?' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Confirm delete' }))

    await waitFor(() => {
      expect(onDeleteTransaction).toHaveBeenCalledWith('transaction-1')
    })

    expect(onDeleteTransaction).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('does not delete a transaction when confirmation is cancelled', () => {
    const onDeleteTransaction = vi.fn()

    render(
      <TransactionsPage
        transactions={[testExpense]}
        accounts={[testAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={onDeleteTransaction}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: /^Delete/ }))

    expect(screen.getByRole('dialog')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(onDeleteTransaction).not.toHaveBeenCalled()
    expect(screen.getByText('Groceries')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('displays an error and keeps the transaction visible when deletion fails', async () => {
    const onDeleteTransaction = vi.fn().mockRejectedValue(new Error('Insufficient balance'))

    render(
      <TransactionsPage
        transactions={[testExpense]}
        accounts={[testAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={onDeleteTransaction}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: /^Delete/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Confirm delete' }))

    await waitFor(() => {
      expect(onDeleteTransaction).toHaveBeenCalledWith('transaction-1')
    })

    const dialog = screen.getByRole('dialog')

    expect(dialog).toHaveTextContent('Insufficient balance')
    expect(dialog).toBeInTheDocument()
    expect(screen.getByText('Groceries')).toBeInTheDocument()
  })

  it('allows deleting transactions belonging to archived accounts', async () => {
    const archivedExpense: Transaction = {
      ...testExpense,
      accountId: archivedAccount.id,
    }

    const onDeleteTransaction = vi.fn().mockResolvedValue(undefined)

    render(
      <TransactionsPage
        transactions={[archivedExpense]}
        accounts={[archivedAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={onDeleteTransaction}
      />,
    )

    expect(screen.getByRole('button', { name: /^Edit/ })).toBeDisabled()
    expect(screen.getByRole('button', { name: /^Delete/ })).toBeEnabled()

    fireEvent.click(screen.getByRole('button', { name: /^Delete/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Confirm delete' }))

    await waitFor(() => {
      expect(onDeleteTransaction).toHaveBeenCalledWith('transaction-1')
    })
  })

  it('displays all transactions with the newest first by default', () => {
    const olderExpense: Transaction = {
      ...testExpense,
      id: 'transaction-older',
      description: 'Coffee',
      date: '2026-11-08',
    }

    render(
      <TransactionsPage
        transactions={[olderExpense, testExpense]}
        accounts={[testAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    const transactionItems = screen.getAllByRole('listitem')

    expect(transactionItems).toHaveLength(2)
    expect(transactionItems[0]).toHaveTextContent('Groceries')
    expect(transactionItems[1]).toHaveTextContent('Coffee')
  })

  it('displays only income transactions when the income filter is selected', () => {
    const incomeTransaction: Transaction = {
      ...testExpense,
      id: 'transaction-income',
      type: 'income',
      description: 'Salary',
    }

    render(
      <TransactionsPage
        transactions={[testExpense, incomeTransaction]}
        accounts={[testAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    fireEvent.change(
      screen.getByLabelText('Transaction type', {
        selector: '#transaction-type-filter',
      }),
      {
        target: { value: 'income' },
      },
    )

    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(screen.getByText('Salary')).toBeInTheDocument()
    expect(screen.queryByText('Groceries')).not.toBeInTheDocument()
  })

  it('displays only expense transactions when the expense filter is selected', () => {
    const incomeTransaction: Transaction = {
      ...testExpense,
      id: 'transaction-income',
      type: 'income',
      description: 'Salary',
    }

    render(
      <TransactionsPage
        transactions={[testExpense, incomeTransaction]}
        accounts={[testAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    fireEvent.change(
      screen.getByLabelText('Transaction type', {
        selector: '#transaction-type-filter',
      }),
      {
        target: { value: 'expense' },
      },
    )

    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(screen.getByText('Groceries')).toBeInTheDocument()
    expect(screen.queryByText('Salary')).not.toBeInTheDocument()
  })

  it('displays only transactions belonging to the selected account', () => {
    const secondAccount: Account = {
      ...testAccount,
      id: 'account-2',
      name: 'Cash',
    }

    const secondAccountTransaction: Transaction = {
      ...testExpense,
      id: 'transaction-2',
      description: 'Lunch',
      accountId: secondAccount.id,
    }

    render(
      <TransactionsPage
        transactions={[testExpense, secondAccountTransaction]}
        accounts={[testAccount, secondAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    fireEvent.change(
      screen.getByLabelText('Account', {
        selector: '#transaction-account-filter',
      }),
      {
        target: { value: testAccount.id },
      },
    )

    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(screen.getByText('Groceries')).toBeInTheDocument()
    expect(screen.queryByText('Lunch')).not.toBeInTheDocument()
  })

  it('allows filtering transactions by an archived account', () => {
    const archivedTransaction: Transaction = {
      ...testExpense,
      id: 'transaction-archived',
      description: 'Old purchase',
      accountId: archivedAccount.id,
    }

    render(
      <TransactionsPage
        transactions={[testExpense, archivedTransaction]}
        accounts={[testAccount, archivedAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    fireEvent.change(
      screen.getByLabelText('Account', {
        selector: '#transaction-account-filter',
      }),
      {
        target: { value: archivedAccount.id },
      },
    )

    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(screen.getByText('Old purchase')).toBeInTheDocument()
    expect(screen.queryByText('Groceries')).not.toBeInTheDocument()
  })

  it('displays the oldest transactions first when the sort order is changed', () => {
    const olderExpense: Transaction = {
      ...testExpense,
      id: 'transaction-older',
      description: 'Coffee',
      date: '2026-11-08',
    }

    render(
      <TransactionsPage
        transactions={[testExpense, olderExpense]}
        accounts={[testAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    fireEvent.change(screen.getByLabelText('Sort by date'), {
      target: { value: 'oldest' },
    })

    const transactionItems = screen.getAllByRole('listitem')

    expect(transactionItems).toHaveLength(2)
    expect(transactionItems[0]).toHaveTextContent('Coffee')
    expect(transactionItems[1]).toHaveTextContent('Groceries')
  })

  it('applies transaction type and account filters together', () => {
    const secondAccount: Account = {
      ...testAccount,
      id: 'account-2',
      name: 'Cash',
    }

    const incomeTransaction: Transaction = {
      ...testExpense,
      id: 'transaction-income',
      type: 'income',
      description: 'Salary',
    }

    const secondAccountIncome: Transaction = {
      ...incomeTransaction,
      id: 'transaction-income-2',
      description: 'Freelance work',
      accountId: secondAccount.id,
    }

    render(
      <TransactionsPage
        transactions={[testExpense, incomeTransaction, secondAccountIncome]}
        accounts={[testAccount, secondAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    fireEvent.change(
      screen.getByLabelText('Transaction type', {
        selector: '#transaction-type-filter',
      }),
      { target: { value: 'income' } },
    )

    fireEvent.change(
      screen.getByLabelText('Account', {
        selector: '#transaction-account-filter',
      }),
      { target: { value: testAccount.id } },
    )

    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(screen.getByText('Salary')).toBeInTheDocument()
    expect(screen.queryByText('Groceries')).not.toBeInTheDocument()
    expect(screen.queryByText('Freelance work')).not.toBeInTheDocument()
  })

  it('displays a message when no transactions match the selected filters', () => {
    render(
      <TransactionsPage
        transactions={[testExpense]}
        accounts={[testAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    fireEvent.change(
      screen.getByLabelText('Transaction type', {
        selector: '#transaction-type-filter',
      }),
      { target: { value: 'income' } },
    )

    expect(screen.getByText('No transactions match your filters.')).toBeInTheDocument()

    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
  })

  it('displays only transfer transactions when the transfer filter is selected', () => {
    render(
      <TransactionsPage
        transactions={[testExpense, testTransfer]}
        accounts={[testAccount, secondTestAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    fireEvent.change(
      screen.getByLabelText('Transaction type', {
        selector: '#transaction-type-filter',
      }),
      { target: { value: 'transfer' } },
    )

    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(screen.getByText('Savings transfer')).toBeInTheDocument()
    expect(screen.queryByText('Groceries')).not.toBeInTheDocument()
  })

  it('includes transfers when filtering by their destination account', () => {
    render(
      <TransactionsPage
        transactions={[testExpense, testTransfer]}
        accounts={[testAccount, secondTestAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    fireEvent.change(
      screen.getByLabelText('Account', {
        selector: '#transaction-account-filter',
      }),
      { target: { value: 'account-2' } },
    )

    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(screen.getByText('Savings transfer')).toBeInTheDocument()
    expect(screen.queryByText('Groceries')).not.toBeInTheDocument()
  })

  it('displays both source and destination accounts for transfers', () => {
    render(
      <TransactionsPage
        transactions={[testTransfer]}
        accounts={[testAccount, secondTestAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    expect(screen.getByRole('listitem')).toHaveTextContent('Visa card → Savings account')
  })

  it('displays transfer amounts without income or expense styling', () => {
    render(
      <TransactionsPage
        transactions={[testTransfer]}
        accounts={[testAccount, secondTestAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    const amount = screen.getByText('$50.00')

    expect(amount).toBeInTheDocument()
    expect(amount).not.toHaveClass('text-green-600')
    expect(amount).not.toHaveClass('text-red-600')
  })

  it('disables editing transfers when the destination account is archived', () => {
    const transferToArchivedAccount: Transaction = {
      ...testTransfer,
      destinationAccountId: archivedAccount.id,
    }

    render(
      <TransactionsPage
        transactions={[transferToArchivedAccount]}
        accounts={[testAccount, archivedAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    expect(screen.getByRole('button', { name: /^Edit/ })).toBeDisabled()
  })

  it('allows editing transfers when both accounts are active', () => {
    render(
      <TransactionsPage
        transactions={[testTransfer]}
        accounts={[testAccount, secondTestAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn().mockResolvedValue(testTransfer)}
        onDeleteTransaction={vi.fn()}
      />,
    )

    const editButton = screen.getByRole('button', { name: /^Edit/ })

    expect(editButton).toBeEnabled()

    fireEvent.click(editButton)

    expect(screen.getByRole('heading', { name: 'Edit transaction' })).toBeInTheDocument()
    expect(
      screen.getByLabelText('Transaction type', {
        selector: '#edit-transaction-type',
      }),
    ).toHaveValue('transfer')
  })

  it('displays 10 transactions per page by default', () => {
    const transactions = createTestTransactions(21)

    render(
      <TransactionsPage
        transactions={transactions}
        accounts={[testAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    expect(screen.getAllByRole('listitem')).toHaveLength(10)
    expect(screen.getByText('Transaction 1')).toBeInTheDocument()
    expect(screen.getByText('Transaction 10')).toBeInTheDocument()
    expect(screen.queryByText('Transaction 11')).not.toBeInTheDocument()

    expect(screen.getByText('Showing 1–10 of 21')).toBeInTheDocument()
    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument()
  })

  it('navigates between pages and disables navigation at the boundaries', () => {
    render(
      <TransactionsPage
        transactions={createTestTransactions(21)}
        accounts={[testAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    const previousButton = screen.getByRole('button', { name: 'Previous' })
    const nextButton = screen.getByRole('button', { name: 'Next' })

    expect(previousButton).toBeDisabled()
    expect(nextButton).toBeEnabled()

    fireEvent.click(nextButton)

    expect(screen.getByText('Page 2 of 3')).toBeInTheDocument()
    expect(screen.getByText('Transaction 11')).toBeInTheDocument()
    expect(screen.getByText('Transaction 20')).toBeInTheDocument()
    expect(screen.queryByText('Transaction 1')).not.toBeInTheDocument()

    fireEvent.click(nextButton)

    expect(screen.getByText('Page 3 of 3')).toBeInTheDocument()
    expect(screen.getByText('Transaction 21')).toBeInTheDocument()
    expect(nextButton).toBeDisabled()
    expect(previousButton).toBeEnabled()

    fireEvent.click(previousButton)

    expect(screen.getByText('Page 2 of 3')).toBeInTheDocument()
    expect(nextButton).toBeEnabled()
  })

  it.each([
    { pageSize: '20', expectedCount: 20, expectedPages: 'Page 1 of 2' },
    { pageSize: '50', expectedCount: 21, expectedPages: 'Page 1 of 1' },
  ])('changes the page size to $pageSize', ({ pageSize, expectedCount, expectedPages }) => {
    render(
      <TransactionsPage
        transactions={createTestTransactions(21)}
        accounts={[testAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    fireEvent.change(screen.getByLabelText('Rows per page'), {
      target: { value: pageSize },
    })

    expect(screen.getAllByRole('listitem')).toHaveLength(expectedCount)
    expect(screen.getByText(expectedPages)).toBeInTheDocument()
  })

  it('resets to page one when sorting or filtering changes', () => {
    render(
      <TransactionsPage
        transactions={createTestTransactions(25, 15)}
        accounts={[testAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))

    expect(screen.getByText('Page 3 of 3')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Sort by date'), {
      target: { value: 'oldest' },
    })

    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))

    fireEvent.change(
      screen.getByLabelText('Transaction type', {
        selector: '#transaction-type-filter',
      }),
      { target: { value: 'income' } },
    )

    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(10)
  })

  it('displays a valid page when the transaction list shrinks', () => {
    const { rerender } = render(
      <TransactionsPage
        transactions={createTestTransactions(25)}
        accounts={[testAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))

    expect(screen.getByText('Page 3 of 3')).toBeInTheDocument()

    rerender(
      <TransactionsPage
        transactions={createTestTransactions(5)}
        accounts={[testAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    expect(screen.getByText('Page 1 of 1')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(5)
    expect(screen.getByText('Transaction 1')).toBeInTheDocument()
  })

  it('provides descriptive accessible names for transaction action buttons', () => {
    render(
      <TransactionsPage
        transactions={[testExpense]}
        accounts={[testAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    expect(screen.getByRole('button', { name: 'Edit Groceries' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Delete Groceries' })).toBeInTheDocument()
  })

  it('sorts transactions on the same date by creation time, newest first', () => {
    const transactions = [
      {
        ...testExpense,
        id: 'early',
        description: 'Early transaction',
        createdAt: '2026-11-09T08:00:00.000Z',
      },
      {
        ...testExpense,
        id: 'late',
        description: 'Late transaction',
        createdAt: '2026-11-09T15:00:00.000Z',
      },
      {
        ...testExpense,
        id: 'middle',
        description: 'Middle transaction',
        createdAt: '2026-11-09T11:00:00.000Z',
      },
    ]

    render(
      <TransactionsPage
        transactions={transactions}
        accounts={[testAccount]}
        categories={[testCategory]}
        onCreateTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
      />,
    )

    const descriptions = screen.getAllByText(/transaction$/i)

    expect(descriptions.map((element) => element.textContent)).toEqual([
      'Late transaction',
      'Middle transaction',
      'Early transaction',
    ])
  })
})
