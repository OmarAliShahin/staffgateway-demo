import * as React from "react"
import { TriangleAlertIcon } from "lucide-react"
import { AlertDialog } from "radix-ui"

import { Button } from "@/components/ui/button"

/**
 * Small centered "are you sure?" dialog.
 * Used by SidePanel for the unsaved-changes guard, and usable on its own
 * (delete confirmations, etc.).
 */
type ConfirmDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: React.ReactNode
  description?: React.ReactNode
  confirmLabel: React.ReactNode
  cancelLabel: React.ReactNode
  onConfirm: () => void
}

function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-scrim backdrop-blur-sm data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <AlertDialog.Content className="fixed top-1/2 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-[420px] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-card border border-glass-edge bg-popover p-card shadow-lift backdrop-blur-xl data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95">
          <span className="flex size-11 items-center justify-center rounded-pill bg-destructive-bg text-destructive">
            <TriangleAlertIcon className="size-5" />
          </span>
          <div className="flex flex-col gap-2">
            <AlertDialog.Title className="text-body font-medium text-text">{title}</AlertDialog.Title>
            {description && (
              <AlertDialog.Description className="text-body text-text-muted">
                {description}
              </AlertDialog.Description>
            )}
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <AlertDialog.Cancel asChild>
              <Button variant="secondary">{cancelLabel}</Button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <Button variant="danger" onClick={onConfirm}>
                {confirmLabel}
              </Button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}

export { ConfirmDialog, type ConfirmDialogProps }
