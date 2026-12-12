import { useState } from 'react'

import type { Account } from '../../domain/accounts/account.types'
import type { Transaction } from '../../domain/transactions/transaction.types'
import type { Category } from '../../domain/categories/category.types'
import type { UpdateTransactionInput } from '../../services/transactions/transaction.service.types'

import Dialog from '../../components/ui/Dialog'
import TransactionForm from './TransactionForm'

interface TransactionEditDialogProps {
  transaction: Transaction
  accounts: Account[]
  categories: Category[]
  onUpdateTransaction: (id: string, input: UpdateTransactionInput) => Promise<Transaction>
  onClose: () => void
}

function TransactionEditDialog({
  transaction,
  accounts,
  categories,
  onUpdateTransaction,
  onClose,
}: TransactionEditDialogProps) {
  const [isSaving, setIsSaving] = useState(false)

  return (
    <Dialog
      titleId="edit-transaction-title"
      onClose={onClose}
      isBusy={isSaving}
      className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
    >
      <TransactionForm
        mode="edit"
        accounts={accounts}
        categories={categories}
        transaction={transaction}
        onUpdateTransaction={onUpdateTransaction}
        onCancelEdit={onClose}
        onSavingChange={setIsSaving}
      />
    </Dialog>
  )
}

export default TransactionEditDialog
