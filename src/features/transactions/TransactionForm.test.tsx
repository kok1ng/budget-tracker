import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import type { Account } from '../../domain/accounts/account.types'
import type { Transaction } from '../../domain/transactions/transaction.types'
import type { Category } from '../../domain/categories/category.types'

import TransactionForm from './TransactionForm'

const activeAccount: Account = {
  id: 'account-1',
  name: 'Main account',
  type: 'bank_account',
  currency: 'USD',
  openingBalanceMinor: 100000,
  createdAt: '2026-11-09T10:00:00.000Z',
  updatedAt: '2026-11-09T10:00:00.000Z',
  archivedAt: null,
}

const secondActiveAccount: Account = {
  ...activeAccount,
  id: 'account-2',
  name: 'Savings account',
  type: 'savings',
}

const archivedAccount: Account = {
  ...activeAccount,
  id: 'account-3',
  name: 'Archived account',
  archivedAt: '2026-11-08T10:00:00.000Z',
}

const incomeCategory: Category = {
  id: 'category-1',
  name: 'Salary',
  type: 'income',
  createdAt: '2026-11-09T10:00:00.000Z',
  updatedAt: '2026-11-09T10:00:00.000Z',
}

const expenseCategory: Category = {
  id: 'category-2',
  name: 'Groceries',
  type: 'expense',
  createdAt: '2026-11-09T10:00:00.000Z',
  updatedAt: '2026-11-09T10:00:00.000Z',
}

const testCategories = [incomeCategory, expenseCategory]

const testTransaction: Transaction = {
  id: 'transaction-1',
  type: 'expense',
  amountMinor: 12550,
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
  id: 'transaction-2',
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

function fillValidForm() {
  fireEvent.change(screen.getByLabelText('Amount'), {
    target: { value: '125.50' },
  })

  fireEvent.change(screen.getByLabelText('Description'), {
    target: { value: 'Groceries' },
  })

  fireEvent.change(screen.getByLabelText('Account'), {
    target: { value: 'account-1' },
  })

  fireEvent.change(screen.getByLabelText('Date'), {
    target: { value: '2026-11-09' },
  })
}

function fillValidTransferForm() {
  fireEvent.change(screen.getByLabelText('Transaction type'), {
    target: { value: 'transfer' },
  })

  fireEvent.change(screen.getByLabelText('Amount'), {
    target: { value: '50.00' },
  })

  fireEvent.change(screen.getByLabelText('Description'), {
    target: { value: 'Savings transfer' },
  })

  fireEvent.change(screen.getByLabelText('From account'), {
    target: { value: 'account-1' },
  })

  fireEvent.change(screen.getByLabelText('To account'), {
    target: { value: 'account-2' },
  })

  fireEvent.change(screen.getByLabelText('Date'), {
    target: { value: '2026-11-09' },
  })
}

function submitForm(buttonName = 'Add transaction') {
  const form = screen
    .getByRole('button', {
      name: buttonName,
    })
    .closest('form')

  if (!form) {
    throw new Error('Transaction form was not found.')
  }

  fireEvent.submit(form)
}

describe('TransactionForm', () => {
  it('renders the transaction form with default values', () => {
    render(
      <TransactionForm
        mode="create"
        accounts={[activeAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Add transaction' })).toBeInTheDocument()

    expect(screen.getByLabelText('Transaction type')).toHaveValue('expense')
    expect(screen.getByLabelText('Amount')).toHaveValue('')
    expect(screen.getByLabelText('Description')).toHaveValue('')
    expect(screen.getByLabelText('Account')).toHaveValue('account-1')
    const dateValue = screen.getByLabelText('Date').getAttribute('value')
    expect(dateValue).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('shows only active accounts in the account selector', () => {
    render(
      <TransactionForm
        mode="create"
        accounts={[activeAccount, secondActiveAccount, archivedAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
      />,
    )

    const accountSelect = screen.getByLabelText('Account')

    expect(accountSelect).toHaveValue('account-1')
    expect(screen.getByRole('option', { name: 'Main account' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Savings account' })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: 'Archived account' })).not.toBeInTheDocument()
  })

  it('disables the transfer option when there is only one active account', () => {
    render(
      <TransactionForm
        mode="create"
        accounts={[activeAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
      />,
    )

    expect(screen.getByRole('option', { name: 'Transfer' })).toBeDisabled()
  })

  it('enables the transfer option when there are at least two active accounts', () => {
    render(
      <TransactionForm
        mode="create"
        accounts={[activeAccount, secondActiveAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
      />,
    )

    expect(screen.getByRole('option', { name: 'Transfer' })).toBeEnabled()
  })

  it('does not count archived accounts when determining transfer availability', () => {
    render(
      <TransactionForm
        mode="create"
        accounts={[activeAccount, archivedAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
      />,
    )

    expect(screen.getByRole('option', { name: 'Transfer' })).toBeDisabled()
  })

  it('shows an explanatory message when there are no active accounts', () => {
    render(
      <TransactionForm
        mode="create"
        accounts={[archivedAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
      />,
    )

    expect(screen.getByRole('heading', { name: 'No active accounts' })).toBeInTheDocument()

    expect(screen.queryByRole('button', { name: 'Add transaction' })).not.toBeInTheDocument()
  })

  it('creates an expense with the expected input and calls onSuccess', async () => {
    const onCreateTransaction = vi.fn().mockResolvedValue(testTransaction)
    const onSuccess = vi.fn()

    render(
      <TransactionForm
        mode="create"
        accounts={[activeAccount]}
        categories={[]}
        onCreateTransaction={onCreateTransaction}
        onSuccess={onSuccess}
      />,
    )

    expect(screen.getByLabelText('Transaction type')).toHaveValue('expense')

    fillValidForm()
    submitForm()

    await waitFor(() => {
      expect(onCreateTransaction).toHaveBeenCalledWith({
        type: 'expense',
        amountMinor: 12550,
        description: 'Groceries',
        categoryId: null,
        accountId: 'account-1',
        date: '2026-11-09',
      })
    })

    expect(onSuccess).toHaveBeenCalledOnce()
  })

  it('creates an income transaction when income is selected', async () => {
    const onCreateTransaction = vi.fn().mockResolvedValue({
      ...testTransaction,
      type: 'income',
    })

    render(
      <TransactionForm
        mode="create"
        initialType="income"
        accounts={[activeAccount]}
        categories={[]}
        onCreateTransaction={onCreateTransaction}
      />,
    )

    fireEvent.change(screen.getByLabelText('Transaction type'), {
      target: { value: 'income' },
    })

    fillValidForm()
    submitForm()

    await waitFor(() => {
      expect(onCreateTransaction).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'income',
          amountMinor: 12550,
        }),
      )
    })
  })

  it('rejects zero amounts without calling the creation callback', async () => {
    const onCreateTransaction = vi.fn()

    render(
      <TransactionForm
        mode="create"
        accounts={[activeAccount]}
        categories={[]}
        onCreateTransaction={onCreateTransaction}
      />,
    )

    fillValidForm()

    fireEvent.change(screen.getByLabelText('Amount'), {
      target: { value: '0' },
    })

    submitForm()

    expect(await screen.findByRole('alert')).toHaveTextContent('Amount must be greater than zero.')
    expect(onCreateTransaction).not.toHaveBeenCalled()
  })

  it('rejects invalid amount formats', async () => {
    const onCreateTransaction = vi.fn()

    render(
      <TransactionForm
        mode="create"
        accounts={[activeAccount]}
        categories={[]}
        onCreateTransaction={onCreateTransaction}
      />,
    )

    fillValidForm()

    fireEvent.change(screen.getByLabelText('Amount'), {
      target: { value: '124,50' },
    })

    submitForm()

    expect(await screen.findByRole('alert')).toHaveTextContent('Enter a valid amount.')
    expect(onCreateTransaction).not.toHaveBeenCalled()
  })

  it('does not call onSuccess when creation fails', async () => {
    const onCreateTransaction = vi
      .fn()
      .mockRejectedValue(new Error('Insufficient account balance.'))
    const onSuccess = vi.fn()

    render(
      <TransactionForm
        mode="create"
        accounts={[activeAccount]}
        categories={[]}
        onCreateTransaction={onCreateTransaction}
        onSuccess={onSuccess}
      />,
    )

    fillValidForm()
    submitForm()

    expect(await screen.findByRole('alert')).toHaveTextContent('Insufficient account balance.')

    expect(screen.getByLabelText('Amount')).toHaveValue('125.50')
    expect(screen.getByLabelText('Description')).toHaveValue('Groceries')
    expect(onSuccess).not.toHaveBeenCalled()
  })

  it('preserves form values and displays an error after failed creation', async () => {
    const onCreateTransaction = vi
      .fn()
      .mockRejectedValue(new Error('Insufficient account balance.'))

    render(
      <TransactionForm
        mode="create"
        accounts={[activeAccount]}
        categories={[]}
        onCreateTransaction={onCreateTransaction}
      />,
    )

    fillValidForm()
    submitForm()

    expect(await screen.findByRole('alert')).toHaveTextContent('Insufficient account balance.')

    expect(screen.getByLabelText('Amount')).toHaveValue('125.50')
    expect(screen.getByLabelText('Description')).toHaveValue('Groceries')
    expect(screen.getByLabelText('Account')).toHaveValue('account-1')
    expect(screen.getByLabelText('Date')).toHaveValue('2026-11-09')
  })

  it('disables the submit button while creation is pending', async () => {
    let resolveCreation: (transaction: Transaction) => void = () => {}

    const onCreateTransaction = vi.fn(
      () =>
        new Promise<Transaction>((resolve) => {
          resolveCreation = resolve
        }),
    )
    const onSuccess = vi.fn()

    render(
      <TransactionForm
        mode="create"
        accounts={[activeAccount]}
        categories={[]}
        onCreateTransaction={onCreateTransaction}
        onSuccess={onSuccess}
      />,
    )

    fillValidForm()
    submitForm()

    expect(await screen.findByRole('button', { name: 'Saving...' })).toBeDisabled()

    resolveCreation(testTransaction)

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalledOnce()
    })

    expect(screen.getByRole('button', { name: 'Add transaction' })).toBeEnabled()
  })

  it('renders the edit form with the selected transaction values', () => {
    render(
      <TransactionForm
        mode="edit"
        accounts={[activeAccount, secondActiveAccount]}
        categories={[]}
        transaction={testTransaction}
        onUpdateTransaction={vi.fn().mockResolvedValue(testTransaction)}
        onCancelEdit={vi.fn()}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Edit transaction' })).toBeInTheDocument()

    expect(screen.getByLabelText('Transaction type')).toHaveValue('expense')
    expect(screen.getByLabelText('Amount')).toHaveValue('125.50')
    expect(screen.getByLabelText('Description')).toHaveValue('Groceries')
    expect(screen.getByLabelText('Account')).toHaveValue('account-1')
    expect(screen.getByLabelText('Date')).toHaveValue('2026-11-09')

    expect(screen.getByRole('button', { name: 'Save changes' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument()
  })

  it('shows only active accounts when editing a transaction', () => {
    render(
      <TransactionForm
        mode="edit"
        accounts={[activeAccount, secondActiveAccount, archivedAccount]}
        categories={[]}
        transaction={testTransaction}
        onUpdateTransaction={vi.fn().mockResolvedValue(testTransaction)}
        onCancelEdit={vi.fn()}
      />,
    )

    expect(screen.getByRole('option', { name: 'Main account' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Savings account' })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: 'Archived account' })).not.toBeInTheDocument()
  })

  it('updates a transaction with the selected account', async () => {
    const onUpdateTransaction = vi.fn().mockResolvedValue({
      ...testTransaction,
      accountId: 'account-2',
      currency: 'EUR',
    })

    render(
      <TransactionForm
        mode="edit"
        accounts={[activeAccount, secondActiveAccount]}
        categories={[]}
        transaction={testTransaction}
        onUpdateTransaction={onUpdateTransaction}
        onCancelEdit={vi.fn()}
      />,
    )

    fireEvent.change(screen.getByLabelText('Account'), {
      target: { value: 'account-2' },
    })

    fireEvent.change(screen.getByLabelText('Description'), {
      target: { value: 'Updated groceries' },
    })

    submitForm('Save changes')

    await waitFor(() => {
      expect(onUpdateTransaction).toHaveBeenCalledWith('transaction-1', {
        type: 'expense',
        amountMinor: 12550,
        description: 'Updated groceries',
        categoryId: null,
        accountId: 'account-2',
        date: '2026-11-09',
      })
    })

    expect(await screen.findByRole('status')).toHaveTextContent('Transaction updated successfully.')
  })

  it('preserves edited values and displays an error after failed update', async () => {
    const onUpdateTransaction = vi
      .fn()
      .mockRejectedValue(new Error('Insufficient account balance.'))

    render(
      <TransactionForm
        mode="edit"
        accounts={[activeAccount, secondActiveAccount]}
        categories={[]}
        transaction={testTransaction}
        onUpdateTransaction={onUpdateTransaction}
        onCancelEdit={vi.fn()}
      />,
    )

    fireEvent.change(screen.getByLabelText('Amount'), {
      target: { value: '150.00' },
    })

    fireEvent.change(screen.getByLabelText('Description'), {
      target: { value: 'Updated groceries' },
    })

    submitForm('Save changes')

    expect(await screen.findByRole('alert')).toHaveTextContent('Insufficient account balance.')

    expect(screen.getByLabelText('Amount')).toHaveValue('150.00')
    expect(screen.getByLabelText('Description')).toHaveValue('Updated groceries')
    expect(screen.getByLabelText('Account')).toHaveValue('account-1')
  })

  it('calls the cancel callback when editing is cancelled', () => {
    const onCancelEdit = vi.fn()

    render(
      <TransactionForm
        mode="edit"
        accounts={[activeAccount]}
        categories={[]}
        transaction={testTransaction}
        onUpdateTransaction={vi.fn().mockResolvedValue(testTransaction)}
        onCancelEdit={onCancelEdit}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(onCancelEdit).toHaveBeenCalledOnce()
  })

  it('shows the destination account selector only for transfers', () => {
    render(
      <TransactionForm
        mode="create"
        accounts={[activeAccount, secondActiveAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
      />,
    )

    expect(screen.queryByLabelText('To account')).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Transaction type'), {
      target: { value: 'transfer' },
    })

    expect(screen.getByLabelText('To account')).toBeInTheDocument()
  })

  it('excludes the source account from destination options', () => {
    render(
      <TransactionForm
        mode="create"
        accounts={[activeAccount, secondActiveAccount, archivedAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
      />,
    )

    fireEvent.change(screen.getByLabelText('Transaction type'), {
      target: { value: 'transfer' },
    })

    const destinationSelect = screen.getByLabelText('To account')
    const destinationOptions = within(destinationSelect)

    expect(destinationSelect).toHaveValue('account-2')

    expect(
      destinationOptions.queryByRole('option', { name: 'Main account' }),
    ).not.toBeInTheDocument()

    expect(destinationOptions.getByRole('option', { name: 'Savings account' })).toBeInTheDocument()

    expect(
      destinationOptions.queryByRole('option', { name: 'Archived account' }),
    ).not.toBeInTheDocument()
  })

  it('changes the destination when the selected source becomes the destination', () => {
    render(
      <TransactionForm
        mode="create"
        accounts={[activeAccount, secondActiveAccount]}
        categories={[]}
        onCreateTransaction={vi.fn()}
      />,
    )

    fireEvent.change(screen.getByLabelText('Transaction type'), {
      target: { value: 'transfer' },
    })

    expect(screen.getByLabelText('To account')).toHaveValue('account-2')

    fireEvent.change(screen.getByLabelText('From account'), {
      target: { value: 'account-2' },
    })

    expect(screen.getByLabelText('To account')).toHaveValue('account-1')
  })

  it('creates a transfer with the expected input', async () => {
    const onCreateTransaction = vi.fn().mockResolvedValue(testTransfer)
    const onSuccess = vi.fn()

    render(
      <TransactionForm
        mode="create"
        accounts={[activeAccount, secondActiveAccount]}
        categories={[]}
        onCreateTransaction={onCreateTransaction}
        onSuccess={onSuccess}
      />,
    )

    fillValidTransferForm()
    submitForm()

    await waitFor(() => {
      expect(onCreateTransaction).toHaveBeenCalledWith({
        type: 'transfer',
        amountMinor: 5000,
        description: 'Savings transfer',
        accountId: 'account-1',
        destinationAccountId: 'account-2',
        date: '2026-11-09',
      })
    })

    expect(onSuccess).toHaveBeenCalledOnce()
  })

  it('renders the edit form with the selected transfer values', () => {
    render(
      <TransactionForm
        mode="edit"
        accounts={[activeAccount, secondActiveAccount]}
        categories={[]}
        transaction={testTransfer}
        onUpdateTransaction={vi.fn().mockResolvedValue(testTransfer)}
        onCancelEdit={vi.fn()}
      />,
    )

    expect(screen.getByLabelText('Transaction type')).toHaveValue('transfer')
    expect(screen.getByLabelText('Amount')).toHaveValue('50.00')
    expect(screen.getByLabelText('Description')).toHaveValue('Savings transfer')
    expect(screen.getByLabelText('From account')).toHaveValue('account-1')
    expect(screen.getByLabelText('To account')).toHaveValue('account-2')
    expect(screen.getByLabelText('Date')).toHaveValue('2026-11-09')
  })

  it('shows only expense categories by default', () => {
    render(
      <TransactionForm
        mode="create"
        accounts={[activeAccount]}
        categories={testCategories}
        onCreateTransaction={vi.fn()}
      />,
    )

    const categorySelect = screen.getByLabelText('Category (optional)')

    expect(within(categorySelect).getByRole('option', { name: 'Groceries' })).toBeInTheDocument()
    expect(within(categorySelect).queryByRole('option', { name: 'Salary' })).not.toBeInTheDocument()
  })

  it('shows only income categories when income is selected', () => {
    render(
      <TransactionForm
        mode="create"
        accounts={[activeAccount]}
        categories={testCategories}
        onCreateTransaction={vi.fn()}
      />,
    )

    fireEvent.change(screen.getByLabelText('Transaction type'), {
      target: { value: 'income' },
    })

    const categorySelect = screen.getByLabelText('Category (optional)')

    expect(within(categorySelect).getByRole('option', { name: 'Salary' })).toBeInTheDocument()
    expect(
      within(categorySelect).queryByRole('option', { name: 'Groceries' }),
    ).not.toBeInTheDocument()
  })

  it('creates a transaction with the selected category', async () => {
    const onCreateTransaction = vi.fn().mockResolvedValue(testTransaction)

    render(
      <TransactionForm
        mode="create"
        accounts={[activeAccount]}
        categories={testCategories}
        onCreateTransaction={onCreateTransaction}
      />,
    )

    fillValidForm()

    fireEvent.change(screen.getByLabelText('Category (optional)'), {
      target: { value: 'category-2' },
    })

    submitForm()

    await waitFor(() => {
      expect(onCreateTransaction).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'expense',
          categoryId: 'category-2',
        }),
      )
    })
  })

  it('hides the category selector when transfer is selected', () => {
    render(
      <TransactionForm
        mode="create"
        accounts={[activeAccount, secondActiveAccount]}
        categories={testCategories}
        onCreateTransaction={vi.fn()}
      />,
    )

    fireEvent.change(screen.getByLabelText('Transaction type'), {
      target: { value: 'transfer' },
    })

    expect(screen.queryByLabelText('Category (optional)')).not.toBeInTheDocument()
  })

  it('clears the selected category when transaction type changes', () => {
    render(
      <TransactionForm
        mode="create"
        accounts={[activeAccount]}
        categories={testCategories}
        onCreateTransaction={vi.fn()}
      />,
    )

    const categorySelect = screen.getByLabelText('Category (optional)')

    fireEvent.change(categorySelect, {
      target: { value: 'category-2' },
    })

    expect(categorySelect).toHaveValue('category-2')

    fireEvent.change(screen.getByLabelText('Transaction type'), {
      target: { value: 'income' },
    })

    expect(screen.getByLabelText('Category (optional)')).toHaveValue('')
  })

  it('preserves the selected category when editing a transaction', () => {
    const categorizedTransaction: Transaction = {
      ...testTransaction,
      categoryId: 'category-2',
    }

    render(
      <TransactionForm
        mode="edit"
        accounts={[activeAccount]}
        categories={testCategories}
        transaction={categorizedTransaction}
        onUpdateTransaction={vi.fn().mockResolvedValue(categorizedTransaction)}
        onCancelEdit={vi.fn()}
      />,
    )

    expect(screen.getByLabelText('Category (optional)')).toHaveValue('category-2')
  })
})
