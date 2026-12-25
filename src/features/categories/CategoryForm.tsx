import { useState, type FormEvent } from 'react'

import type { Category, CategoryType } from '../../domain/categories/category.types'
import type { CreateCategoryInput } from '../../services/categories/category.service.types'

interface CategoryFormProps {
  onCreateCategory: (input: CreateCategoryInput) => Promise<Category>
  onSuccess?: () => void
}

function CategoryForm({ onCreateCategory, onSuccess }: CategoryFormProps) {
  const [name, setName] = useState('')
  const [type, setType] = useState<CategoryType>('expense')

  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setErrorMessage(null)

    const trimmedName = name.trim()

    if (trimmedName.length === 0) {
      setErrorMessage('Enter a category name.')
      return
    }

    setIsSaving(true)

    try {
      await onCreateCategory({
        name: trimmedName,
        type,
      })

      setName('')
      setType('expense')
      onSuccess?.()
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred while creating the category.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  const inputClassName =
    'mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus-visible:border-slate-500 focus-visible:ring-2 focus-visible:ring-slate-200 disabled:cursor-not-allowed disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus-visible:ring-slate-700 dark:disabled:bg-slate-800 dark:disabled:text-slate-100'
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Add category</h2>

      <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
        <div>
          <label
            htmlFor="category-name"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Category name
          </label>
          <input
            id="category-name"
            type="text"
            className={inputClassName}
            placeholder="e.g. Groceries"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            disabled={isSaving}
          />
        </div>

        <div>
          <label
            htmlFor="category-type"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Category type
          </label>
          <select
            id="category-type"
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

        <button
          type="submit"
          disabled={isSaving}
          className="rounded-lg border border-slate-900 bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-700 dark:hover:border-slate-600 dark:hover:bg-slate-600"
        >
          {isSaving ? 'Saving...' : 'Add category'}
        </button>
      </form>
    </section>
  )
}

export default CategoryForm
