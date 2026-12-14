import { createRef, useRef } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { AddMenuButton, AddMenuPanel } from './AddMenu'
import type { AddMenuAction } from './AddMenu'

interface TestPanelProps {
  isOpen: boolean
  onClose: () => void
  actions: AddMenuAction[]
}

function TestPanel({ isOpen, onClose, actions }: TestPanelProps) {
  const triggerRef = useRef<HTMLButtonElement>(null)

  return (
    <>
      <button ref={triggerRef} type="button">
        Add
      </button>

      <AddMenuPanel
        isOpen={isOpen}
        onClose={onClose}
        actions={actions}
        panelId="add-actions"
        triggerRef={triggerRef}
      />
    </>
  )
}

describe('AddMenuButton', () => {
  it('renders the Add button when closed', () => {
    render(
      <AddMenuButton
        isOpen={false}
        onToggle={vi.fn()}
        panelId="add-actions"
        buttonRef={createRef<HTMLButtonElement>()}
      />,
    )

    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument()
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false')
  })

  it('shows Close when open', () => {
    render(
      <AddMenuButton
        isOpen
        onToggle={vi.fn()}
        panelId="add-actions"
        buttonRef={createRef<HTMLButtonElement>()}
      />,
    )

    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument()
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true')
  })

  it('calls onToggle when clicked', () => {
    const onToggle = vi.fn()

    render(
      <AddMenuButton
        isOpen={false}
        onToggle={onToggle}
        panelId="add-actions"
        buttonRef={createRef<HTMLButtonElement>()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(onToggle).toHaveBeenCalledOnce()
  })
})

describe('AddMenuPanel', () => {
  const actions: AddMenuAction[] = [
    {
      id: 'account',
      label: 'Add account',
      description: 'Create a new financial account.',
      onSelect: vi.fn(),
    },
  ]

  it('does not render when closed', () => {
    render(<TestPanel isOpen={false} onClose={vi.fn()} actions={actions} />)

    expect(screen.queryByText('Add account')).not.toBeInTheDocument()
  })

  it('renders actions when open', () => {
    render(<TestPanel isOpen onClose={vi.fn()} actions={actions} />)

    expect(screen.getByRole('button', { name: /Add account/ })).toBeInTheDocument()
    expect(screen.getByText('Create a new financial account.')).toBeInTheDocument()
  })

  it('calls the selected action and closes the panel', () => {
    const onSelect = vi.fn()
    const onClose = vi.fn()

    const testActions: AddMenuAction[] = [{ id: 'account', label: 'Add account', onSelect }]

    render(<TestPanel isOpen onClose={onClose} actions={testActions} />)

    fireEvent.click(screen.getByRole('button', { name: 'Add account' }))

    expect(onSelect).toHaveBeenCalledOnce()
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('does not select a disabled action', () => {
    const onSelect = vi.fn()
    const onClose = vi.fn()

    const testActions: AddMenuAction[] = [
      {
        id: 'transfer',
        label: 'Add transfer',
        description: 'Requires at least two active accounts.',
        disabled: true,
        onSelect,
      },
    ]

    render(<TestPanel isOpen onClose={onClose} actions={testActions} />)

    const actionButton = screen.getByRole('button', { name: /Add transfer/ })

    expect(actionButton).toBeDisabled()

    fireEvent.click(actionButton)

    expect(onSelect).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()
  })

  it('closes when the user clicks outside', () => {
    const onClose = vi.fn()

    render(<TestPanel isOpen onClose={onClose} actions={actions} />)

    fireEvent.pointerDown(document.body)

    expect(onClose).toHaveBeenCalledOnce()
  })

  it('does not close when the user clicks inside the panel', () => {
    const onClose = vi.fn()

    render(<TestPanel isOpen onClose={onClose} actions={actions} />)

    fireEvent.pointerDown(screen.getByRole('button', { name: /Add account/ }))

    expect(onClose).not.toHaveBeenCalled()
  })

  it('closes on Escape and restores focus to the Add button', () => {
    const onClose = vi.fn()

    render(<TestPanel isOpen onClose={onClose} actions={actions} />)

    const trigger = screen.getByRole('button', { name: 'Add' })
    fireEvent.keyDown(document, { key: 'Escape' })

    expect(onClose).toHaveBeenCalledOnce()
    expect(trigger).toHaveFocus()
  })
})
