import { useLayoutEffect, useRef, type ReactNode } from 'react'

interface DialogProps {
  titleId: string
  onClose: () => void
  isBusy?: boolean
  closeOnBackdropClick?: boolean
  className?: string
  backdropClassName?: string
  children: ReactNode
}

function Dialog({
  titleId,
  onClose,
  isBusy = false,
  closeOnBackdropClick = false,
  className = '',
  backdropClassName = 'backdrop:bg-slate-900/50',
  children,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useLayoutEffect(() => {
    const dialog = dialogRef.current

    if (dialog === null) {
      return
    }

    const previouslyFocusedElement =
      document.activeElement instanceof HTMLElement ? document.activeElement : null

    if (!dialog.open) {
      dialog.showModal()
    }

    return () => {
      if (dialog.open) {
        dialog.close()
      }

      if (previouslyFocusedElement?.isConnected) {
        previouslyFocusedElement.focus()
      }
    }
  }, [])

  function handleCancel(event: React.SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault()

    if (!isBusy) {
      onClose()
    }
  }

  function handleClick(event: React.MouseEvent<HTMLDialogElement>) {
    if (closeOnBackdropClick && event.target === event.currentTarget && !isBusy) {
      onClose()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={handleCancel}
      onClick={handleClick}
      className={`fixed inset-0 m-0 flex h-full w-full max-h-none max-w-none items-center justify-center border-0 bg-transparent p-4 ${backdropClassName}`}
    >
      <div className={className}>{children}</div>
    </dialog>
  )
}

export default Dialog
