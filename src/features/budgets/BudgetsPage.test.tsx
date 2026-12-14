import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import type { Budget } from '../../domain/budgets/budget.types'
import type { Category } from '../../domain/categories/category.types'
import type { Transaction } from '../../domain/transactions/transaction.types'
import type {
  CreateBudgetInput,
  UpdateBudgetInput,
} from '../../services/budgets/budget.service.types'

import BudgetsPage from './BudgetsPage'

const expenseCategory: Category = {
  id: 'category-1',
  name: 'Groceries',
  type: 'expense',
  createdAt: '2026-11-01T10:00:00.000Z',
  updatedAt: '2026-11-01T10:00:00.000Z',
}

const incomeCategory: Category = {
  id: 'category-2',
  name: 'Salary',
  type: 'income',
  createdAt: '2026-11-01T10:00:00.000Z',
  updatedAt: '2026-11-01T10:00:00.000Z',
}

const existingBudget: Budget = {
  id: 'budget-1',
  categoryId: 'category-1',
  year: 2026,
  month: 11,
  limitMinor: 50000,
  createdAt: '2026-11-01T10:00:00.000Z',
  updatedAt: '2026-11-01T10:00:00.000Z',
}

function renderBudgetsPage({
  categories = [expenseCategory, incomeCategory],
  budgets = [],
  onCreateBudget,
}: {
  categories?: Category[]
  budgets?: Budget[]
  onCreateBudget?: (input: CreateBudgetInput) => Promise<Budget>
} = {}) {
  const createBudget =
    onCreateBudget ??
    vi.fn(async (input: CreateBudgetInput): Promise<Budget> => ({
      id: 'budget-new',
      ...input,
      createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-01T10:00:00.000Z',
    }))

  const onUpdateBudget = vi.fn(async (id: string, input: UpdateBudgetInput): Promise<Budget> => ({
    ...existingBudget,
    id,
    ...input,
  }))

  const onDeleteBudget = vi.fn(async () => undefined)

  const transactions: Transaction[] = []

  render(
    <BudgetsPage
      budgets={budgets}
      categories={categories}
      transactions={transactions}
      currency="USD"
      onCreateBudget={createBudget}
      onUpdateBudget={onUpdateBudget}
      onDeleteBudget={onDeleteBudget}
    />,
  )

  return { onCreateBudget: createBudget }
}

describe('BudgetsPage', () => {
  it('initially shows the Add button without displaying the budget form', () => {
    renderBudgetsPage()

    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Create a budget' })).not.toBeInTheDocument()
  })

  it('opens the Add menu and displays the Add budget action', () => {
    renderBudgetsPage()

    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(screen.getByRole('button', { name: /Add budget/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument()
  })

  it('opens the budget form after selecting Add budget', () => {
    renderBudgetsPage()

    fireEvent.click(screen.getByRole('button', { name: 'Add' }))
    fireEvent.click(screen.getByRole('button', { name: /Add budget/ }))

    expect(screen.getByRole('heading', { name: 'Create a budget' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Add budget/ })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument()
  })

  it('disables the Add budget action when there are no expense categories', () => {
    renderBudgetsPage({ categories: [incomeCategory] })

    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(screen.getByRole('button', { name: /Add budget/ })).toBeDisabled()
  })

  it('closes the form after successful budget creation', async () => {
    const { onCreateBudget } = renderBudgetsPage()

    fireEvent.click(screen.getByRole('button', { name: 'Add' }))
    fireEvent.click(screen.getByRole('button', { name: /Add budget/ }))

    fireEvent.change(screen.getByLabelText('Expense category'), {
      target: { value: 'category-1' },
    })
    fireEvent.change(screen.getByLabelText('Monthly limit (USD)'), {
      target: { value: '250.00' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Create budget' }))

    await waitFor(() => {
      expect(onCreateBudget).toHaveBeenCalledWith(
        expect.objectContaining({
          categoryId: 'category-1',
          limitMinor: 25000,
        }),
      )
    })

    await waitFor(() => {
      expect(screen.queryByRole('heading', { name: 'Create a budget' })).not.toBeInTheDocument()
    })

    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument()
  })

  it('keeps the form open and displays an error when creation fails', async () => {
    const onCreateBudget = vi.fn(async (): Promise<Budget> => {
      throw new Error('Unable to create budget.')
    })

    renderBudgetsPage({ onCreateBudget })

    fireEvent.click(screen.getByRole('button', { name: 'Add' }))
    fireEvent.click(screen.getByRole('button', { name: /Add budget/ }))

    fireEvent.change(screen.getByLabelText('Expense category'), {
      target: { value: 'category-1' },
    })
    fireEvent.change(screen.getByLabelText('Monthly limit (USD)'), {
      target: { value: '250.00' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Create budget' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to create budget.')
    expect(screen.getByRole('heading', { name: 'Create a budget' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument()
  })

  it('closes the budget form when the Add button is clicked', () => {
    renderBudgetsPage()

    fireEvent.click(screen.getByRole('button', { name: 'Add' }))
    fireEvent.click(screen.getByRole('button', { name: /Add budget/ }))

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))

    expect(screen.queryByRole('heading', { name: 'Create a budget' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument()
  })
})
