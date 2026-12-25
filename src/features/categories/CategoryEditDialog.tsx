import { useState, type FormEvent } from 'react'
import Dialog from '../../components/ui/Dialog'

import type { Category, CategoryType } from '../../domain/categories/category.types'
import type { UpdateCategoryInput } from '../../services/categories/category.service.types'

interface CategoryEditDialogProps {
  category: Category
  onUpdateCategory: (id: string, input: UpdateCategoryInput) => Promise<Category>
  returnFocusTo?: HTMLButtonElement | null
  onClose: () => void
}

function CategoryEditDialog({
  category,
  onUpdateCategory,
  returnFocusTo,
  onClose,
}: CategoryEditDialogProps) {
  const [name, setName] = useState(category.name)
  const [type, setType] = useState<CategoryType>(category.type)

  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage(null)

    const trimmedName = name.trim()

    if (trimmedName.length === 0) {
      setErrorMessage('Category name is required.')
      return
    }

    const input: UpdateCategoryInput = {
      name: trimmedName,
      type,
    }

    setIsSaving(true)

    try {
      await onUpdateCategory(category.id, input)
      onClose()
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred while updating the category.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  const inputClassName =
    'mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus-visible:border-slate-500 focus-visible:ring-2 focus-visible:ring-slate-200 disabled:cursor-not-allowed disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus-visible:ring-slate-700 dark:disabled:bg-slate-800 dark:disabled:text-slate-100'
  return (
    <Dialog
      titleId="edit-category-title"
      onClose={onClose}
      isBusy={isSaving}
      returnFocusTo={returnFocusTo}
      className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900"
    >
      <h2
        id="edit-category-title"
        className="text-lg font-semibold text-slate-900 dark:text-slate-100"
      >
        Edit category
      </h2>

      <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
        <div>
          <label
            htmlFor="edit-category-name"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Category name
          </label>
          <input
            id="edit-category-name"
            type="text"
            autoFocus
            className={inputClassName}
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            disabled={isSaving}
          />
        </div>

        <div>
          <label
            htmlFor="edit-category-type"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Category type
          </label>
          <select
            id="edit-category-type"
            className={inputClassName}
            value={type}
            onChange={(event) => setType(event.target.value as CategoryType)}
            disabled={isSaving}
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </div>

        {errorMessage !== null && (
          <p role="alert" className="text-sm text-red-600">
            {errorMessage}
          </p>
        )}

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSaving}
            className="rounded-lg border border-slate-900 bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-700 dark:hover:border-slate-600 dark:hover:bg-slate-600"
          >
            {isSaving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}

export default CategoryEditDialog
