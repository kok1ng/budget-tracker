import { useCallback, useId, useRef, useState } from 'react'

import PageHeader from '../../components/ui/PageHeader'

import type { Category } from '../../domain/categories/category.types'
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from '../../services/categories/category.service.types'
import { AddMenuButton, AddMenuPanel } from '../../components/ui/AddMenu'

import CategoryForm from './CategoryForm'
import CategorySection from './CategorySection'
import CategoryEditDialog from './CategoryEditDialog'

interface CategoriesPageProps {
  categories: Category[]
  onCreateCategory: (input: CreateCategoryInput) => Promise<Category>
  onUpdateCategory: (id: string, input: UpdateCategoryInput) => Promise<Category>
  onDeleteCategory: (id: string) => Promise<void>
}

function CategoriesPage({
  categories,
  onCreateCategory,
  onUpdateCategory,
  onDeleteCategory,
}: CategoriesPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const [editTrigger, setEditTrigger] = useState<HTMLButtonElement | null>(null)

  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false)
  const [isCategoryFormOpen, setIsCategoryFormOpen] = useState(false)

  const addMenuId = useId()
  const addButtonRef = useRef<HTMLButtonElement>(null)

  const handleCloseAddMenu = useCallback(() => {
    setIsAddMenuOpen(false)
  }, [])

  function handleEditCategory(category: Category, trigger: HTMLButtonElement) {
    setEditTrigger(trigger)
    setSelectedCategory(category)
  }

  const addMenuActions = [
    {
      id: 'category',
      label: 'Add category',
      description: 'Create an income or expense category.',
      onSelect: () => setIsCategoryFormOpen(true),
    },
  ]

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <PageHeader
        title="Categories"
        description="Organize your income and expenses into categories."
        actions={
          <AddMenuButton
            isOpen={isAddMenuOpen || isCategoryFormOpen}
            onToggle={() => {
              if (isAddMenuOpen || isCategoryFormOpen) {
                setIsAddMenuOpen(false)
                setIsCategoryFormOpen(false)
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

      {isCategoryFormOpen && (
        <CategoryForm
          onCreateCategory={onCreateCategory}
          onSuccess={() => setIsCategoryFormOpen(false)}
        />
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <CategorySection
          type="income"
          categories={categories}
          onEditCategory={handleEditCategory}
          onDeleteCategory={onDeleteCategory}
        />

        <CategorySection
          type="expense"
          categories={categories}
          onEditCategory={handleEditCategory}
          onDeleteCategory={onDeleteCategory}
        />
      </div>

      {selectedCategory !== null && (
        <CategoryEditDialog
          key={selectedCategory.id}
          category={selectedCategory}
          onUpdateCategory={onUpdateCategory}
          returnFocusTo={editTrigger}
          onClose={() => setSelectedCategory(null)}
        />
      )}
    </div>
  )
}

export default CategoriesPage
