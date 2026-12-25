import { useEffect, useRef, type RefObject } from 'react'

export interface AddMenuAction {
  id: string
  label: string
  description?: string
  disabled?: boolean
  onSelect: () => void
}

interface AddMenuButtonProps {
  isOpen: boolean
  onToggle: () => void
  panelId: string
  buttonRef: RefObject<HTMLButtonElement | null>
}

interface AddMenuPanelProps {
  isOpen: boolean
  onClose: () => void
  actions: AddMenuAction[]
  panelId: string
  triggerRef: RefObject<HTMLButtonElement | null>
}

export function AddMenuButton({ isOpen, onToggle, panelId, buttonRef }: AddMenuButtonProps) {
  return (
    <button
      ref={buttonRef}
      type="button"
      aria-expanded={isOpen}
      aria-controls={panelId}
      onClick={onToggle}
      className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600"
    >
      <span>{isOpen ? 'Close' : 'Add'}</span>
      <span aria-hidden="true">{isOpen ? '−' : '+'}</span>
    </button>
  )
}

export function AddMenuPanel({ isOpen, onClose, actions, panelId, triggerRef }: AddMenuPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) {
      return
    }

    function handlePointerDown(event: PointerEvent) {
      const target = event.target

      if (!(target instanceof Node)) {
        return
      }

      if (!panelRef.current?.contains(target) && !triggerRef.current?.contains(target)) {
        onClose()
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose, triggerRef])

  if (!isOpen) {
    return null
  }

  return (
    <div
      ref={panelRef}
      id={panelId}
      aria-label="Add actions"
      className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900"
    >
      <div className="grid gap-3">
        {actions.map((action) => (
          <button
            key={action.id}
            type="button"
            onClick={() => {
              action.onSelect()
              onClose()
            }}
            disabled={action.disabled}
            className="w-full rounded-lg border border-slate-200 px-6 py-5 text-center transition hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-slate-200 disabled:hover:bg-white dark:border-slate-700 dark:hover:border-slate-500 dark:hover:bg-slate-800 dark:disabled:hover:border-slate-700 dark:disabled:hover:bg-slate-900"
          >
            <span className="block font-medium text-slate-900 dark:text-slate-100">
              {action.label}
            </span>

            {action.description && (
              <span className="mt-1 block text-sm text-slate-500 dark:text-slate-400">
                {action.description}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
