import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Dialog from './Dialog'

describe('Dialog', () => {
  it('opens the native dialog when mounted', () => {
    render(
      <Dialog titleId="dialog-title" onClose={vi.fn()}>
        <h2 id="dialog-title">Edit account</h2>
      </Dialog>,
    )

    const dialog = screen.getByRole('dialog', {
      name: 'Edit account',
    }) as HTMLDialogElement

    expect(dialog).toBeInTheDocument()
    expect(dialog).toHaveAttribute('open')
    expect(dialog.showModal).toHaveBeenCalledOnce()
  })

  it('calls onClose when Escape is pressed and the dialog is not busy', () => {
    const onClose = vi.fn()

    render(
      <Dialog titleId="dialog-title" onClose={onClose}>
        <h2 id="dialog-title">Edit account</h2>
      </Dialog>,
    )

    const dialog = screen.getByRole('dialog', { name: 'Edit account' })
    const cancelEvent = new Event('cancel', { cancelable: true })

    fireEvent(dialog, cancelEvent)

    expect(cancelEvent.defaultPrevented).toBe(true)
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('prevents Escape from closing the dialog while busy', () => {
    const onClose = vi.fn()

    render(
      <Dialog titleId="dialog-title" onClose={onClose} isBusy>
        <h2 id="dialog-title">Edit account</h2>
      </Dialog>,
    )

    const dialog = screen.getByRole('dialog', { name: 'Edit account' })
    const cancelEvent = new Event('cancel', { cancelable: true })

    fireEvent(dialog, cancelEvent)

    expect(cancelEvent.defaultPrevented).toBe(true)
    expect(onClose).not.toHaveBeenCalled()
  })

  it('closes on backdrop click only when enabled', () => {
    const onClose = vi.fn()

    render(
      <Dialog titleId="dialog-title" onClose={onClose} closeOnBackdropClick>
        <h2 id="dialog-title">Edit account</h2>
        <button type="button">Save</button>
      </Dialog>,
    )

    const dialog = screen.getByRole('dialog', { name: 'Edit account' })

    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(onClose).not.toHaveBeenCalled()

    fireEvent.click(dialog)
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('restores focus to the supplied trigger when unmounted', () => {
    render(<button type="button">Edit account</button>)

    const trigger = screen.getByRole('button', { name: 'Edit account' })
    trigger.focus()

    const { unmount } = render(
      <Dialog titleId="dialog-title" onClose={vi.fn()} returnFocusTo={trigger}>
        <h2 id="dialog-title">Edit account</h2>
        <input aria-label="Account name" autoFocus />
      </Dialog>,
    )

    unmount()

    expect(trigger).toHaveFocus()
  })
})
