import type { ReactNode } from "react"
import { Loader2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Icon } from "@/components/ui/icon"

interface SubmitButtonProps {
  isPending?: boolean
  disabled?: boolean
  children: ReactNode
}

/** Full-width primary submit with the Figma arrow; spinner + disabled while pending. */
export function SubmitButton({ isPending = false, disabled = false, children }: SubmitButtonProps) {
  return (
    <Button type="submit" className="w-full" disabled={isPending || disabled} aria-busy={isPending}>
      {isPending ? (
        <Loader2Icon className="animate-spin" aria-hidden="true" />
      ) : (
        <Icon name="arrow-right" size={18} className="rtl:rotate-180" />
      )}
      {children}
    </Button>
  )
}
