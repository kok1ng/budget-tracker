import { useId, useState } from 'react'

import type { Category, CategoryType } from '../../domain/categories/category.types'

import Dialog from '../../components/ui/Dialog'

interface CategorySectionProps {
  type: CategoryType
  categories: Category[]
  onEditCategory: (category: Category, trigger: HTMLButtonElement) => void
  onDeleteCategory: (id: string) => Promise<void>
}

function CategorySection({
  type,
  categories,
  onEditCategory,
  onDeleteCategory,
}: CategorySectionProps) {
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const deleteCategoryHeadingId = useId()
  const [deleteTrigger, setDeleteTrigger] = useState<HTMLButtonElement | null>(null)

  const sectionCategories = categories.filter((category) => category.type === type)

  const title = type === 'income' ? 'Income categories' : 'Expense categories'

  async function handleDeleteCategory() {
    if (categoryToDelete === null || isDeleting) {
      return
    }

    setErrorMessage(null)
    setIsDeleting(true)

    try {
      await onDeleteCategory(categoryToDelete.id)
      setCategoryToDelete(null)
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred while deleting the category.',
      )
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h2>

      {sectionCategories.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
          No {type} categories yet.
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-slate-100 dark:divide-slate-800">
          {sectionCategories.map((category) => (
            <li
              key={category.id}
              className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="min-w-0 break-words font-medium text-slate-900 dark:text-slate-100">
                {category.name}
              </p>

              <div className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:shrink-0">
                <button
                  type="button"
                  aria-label={`Edit ${category.name}`}
                  onClick={(event) => onEditCategory(category, event.currentTarget)}
                  disabled={isDeleting}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Edit
                </button>

                <button
                  type="button"
                  aria-label={`Delete ${category.name}`}
                  onClick={(event) => {
                    setErrorMessage(null)
                    setDeleteTrigger(event.currentTarget)
                    setCategoryToDelete(category)
                  }}
                  disabled={isDeleting}
                  //className="rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {categoryToDelete !== null && (
        <Dialog
          titleId={deleteCategoryHeadingId}
          onClose={() => {
            setErrorMessage(null)
            setCategoryToDelete(null)
          }}
          isBusy={isDeleting}
          closeOnBackdropClick
          returnFocusTo={deleteTrigger}
          className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-slate-900"
        >
          <h2
            id={deleteCategoryHeadingId}
            className="text-lg font-semibold text-slate-900 dark:text-slate-100"
          >
            Delete {categoryToDelete.name}?
          </h2>

          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            This action cannot be undone. Categories used by transactions cannot be deleted.
          </p>

          {errorMessage !== null && (
            <p role="alert" className="mt-3 text-sm text-red-600">
              {errorMessage}
            </p>
          )}

          <div className="mt-5 flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                setErrorMessage(null)
                setCategoryToDelete(null)
              }}
              disabled={isDeleting}
              autoFocus
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={() => void handleDeleteCategory()}
              disabled={isDeleting}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isDeleting ? 'Deleting...' : 'Confirm delete'}
            </button>
          </div>
        </Dialog>
      )}
    </section>
  )
}

export default CategorySection
