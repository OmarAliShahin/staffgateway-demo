import * as React from "react"
import { XIcon } from "lucide-react"
import { Dialog } from "radix-ui"

import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { strings } from "@/i18n/strings"
import { cn } from "@/lib/utils"
import { useLocale } from "@/providers/app-providers"

/**
 * Side panel (sheet) for create / edit / view screens.
 *
 * Behavior lives here, content is passed in:
 *  - slides in from the inline end (right in EN, left in AR), blurred scrim
 *  - header (optional leading slot + title + description) and close button
 *  - body scrolls, header and footer stay put
 *  - Esc, scrim click, ✕ and <SidePanelClose> all go through one close path;
 *    when `dirty` is true that path asks "Are you sure you want to leave?" first
 *
 * After a successful save, close it yourself with `onOpenChange(false)`;
 * that skips the guard.
 *
 * Responsive: full screen on phones, a 640px panel on the inline end from sm
 * (640px) up. Slides from the side on every size.
 */
type SidePanelProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: React.ReactNode
  description?: React.ReactNode
  /** Rendered before the title, e.g. an avatar. */
  leading?: React.ReactNode
  /** Sticky action bar at the bottom. Omit for read-only views. */
  footer?: React.ReactNode
  /** Unsaved changes: closing asks for confirmation. */
  dirty?: boolean
  className?: string
  children: React.ReactNode
}

function SidePanel({
  open,
  onOpenChange,
  title,
  description,
  leading,
  footer,
  dirty = false,
  className,
  children,
}: SidePanelProps) {
  const { locale } = useLocale()
  const t = strings[locale].sidePanel
  const [confirmOpen, setConfirmOpen] = React.useState(false)

  const handleOpenChange = (next: boolean) => {
    if (next) return onOpenChange(true)
    if (dirty) return setConfirmOpen(true)
    onOpenChange(false)
  }

  const handleLeave = () => {
    setConfirmOpen(false)
    onOpenChange(false)
  }

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-scrim backdrop-blur-sm data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          {...(description ? {} : { "aria-describedby": undefined })}
          className={cn(
            "fixed inset-y-0 end-0 z-50 flex w-full flex-col bg-popover shadow-lift backdrop-blur-xl sm:max-w-[640px]",
            "duration-300 ease-out data-[state=open]:animate-in data-[state=open]:slide-in-from-end",
            "data-[state=closed]:animate-out data-[state=closed]:slide-out-to-end data-[state=closed]:duration-200",
            className
          )}
        >
          <header className="flex items-start gap-3 border-b border-hairline px-page-mobile py-5 md:px-card">
            {leading}
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <Dialog.Title className="text-section-title text-text">{title}</Dialog.Title>
              {description && (
                <Dialog.Description className="text-caption text-text-muted">
                  {description}
                </Dialog.Description>
              )}
            </div>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon-sm" aria-label={t.close}>
                <XIcon />
              </Button>
            </Dialog.Close>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto px-page-mobile py-5 md:px-card">
            {children}
          </div>

          {footer && (
            <footer className="flex flex-wrap justify-end gap-2 border-t border-hairline px-page-mobile pt-4 pb-safe md:px-card">
              {footer}
            </footer>
          )}

          <ConfirmDialog
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            title={t.leaveTitle}
            description={t.leaveBody}
            cancelLabel={t.stay}
            confirmLabel={t.leave}
            onConfirm={handleLeave}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

/** Wrap any button with this to close the panel through the dirty guard. */
const SidePanelClose = Dialog.Close

export { SidePanel, SidePanelClose, type SidePanelProps }
