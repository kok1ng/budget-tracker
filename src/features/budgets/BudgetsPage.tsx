import { useCallback, useId, useRef, useState } from 'react'

import type { Category } from '../../domain/categories/category.types'
import type { Transaction } from '../../domain/transactions/transaction.types'
import type { Budget } from '../../domain/budgets/budget.types'
import type {
  CreateBudgetInput,
  UpdateBudgetInput,
} from '../../services/budgets/budget.service.types'
import type { CurrencyCode } from '../../domain/money/money.types'
import { AddMenuButton, AddMenuPanel } from '../../components/ui/AddMenu'

import PageHeader from '../../components/ui/PageHeader'
import BudgetForm from './BudgetForm'
import BudgetList from './BudgetList'

interface BudgetsPageProps {
  budgets: Budget[]
  categories: Category[]
  transactions: Transaction[]
  currency: CurrencyCode | null
  onCreateBudget: (input: CreateBudgetInput) => Promise<Budget>
  onUpdateBudget: (id: string, input: UpdateBudgetInput) => Promise<Budget>
  onDeleteBudget: (id: string) => Promise<void>
}

function BudgetsPage({
  budgets,
  categories,
  transactions,
  currency,
  onCreateBudget,
  onUpdateBudget,
  onDeleteBudget,
}: BudgetsPageProps) {
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false)
  const [isBudgetFormOpen, setIsBudgetFormOpen] = useState(false)

  const addMenuId = useId()
  const addButtonRef = useRef<HTMLButtonElement>(null)

  const closeAddMenu = useCallback(() => {
    setIsAddMenuOpen(false)
  }, [])

  const handleAddButtonToggle = useCallback(() => {
    if (isAddMenuOpen || isBudgetFormOpen) {
      setIsAddMenuOpen(false)
      setIsBudgetFormOpen(false)
      return
    }

    setIsAddMenuOpen(true)
  }, [isAddMenuOpen, isBudgetFormOpen])

  const handleAddBudget = useCallback(() => {
    setIsBudgetFormOpen(true)
  }, [])

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <PageHeader
        title="Budgets"
        description="Plan and monitor your spending limits."
        actions={
          <AddMenuButton
            isOpen={isAddMenuOpen || isBudgetFormOpen}
            onToggle={handleAddButtonToggle}
            panelId={addMenuId}
            buttonRef={addButtonRef}
          />
        }
        below={
          <AddMenuPanel
            isOpen={isAddMenuOpen}
            onClose={closeAddMenu}
            actions={[
              {
                id: 'budget',
                label: 'Add budget',
                description: 'Set a monthly spending limit for an expense category.',
                onSelect: handleAddBudget,
                disabled: categories.every((category) => category.type !== 'expense'),
              },
            ]}
            panelId={addMenuId}
            triggerRef={addButtonRef}
          />
        }
      />

      {isBudgetFormOpen && (
        <BudgetForm
          categories={categories}
          currency={currency}
          budgets={budgets}
          onCreateBudget={onCreateBudget}
          onSuccess={() => setIsBudgetFormOpen(false)}
        />
      )}

      <BudgetList
        budgets={budgets}
        categories={categories}
        transactions={transactions}
        currency={currency}
        onUpdateBudget={onUpdateBudget}
        onDeleteBudget={onDeleteBudget}
      />
    </div>
  )
}

export default BudgetsPage
