import * as React from "react"
import { cva } from "class-variance-authority"

import { Icon, type IconName } from "@/components/ui/icon"
import { cn } from "@/lib/utils"

/**
 * Figma "Callout" (node 8:3269): a message strip.
 *  - appearance=filled: tinted by tone (info / success / warning / destructive
 *    with their fixed icon; neutral = soft glass note)
 *  - appearance=outline: no fill, dashed top rule, small muted text (sign-in note)
 *  - appearance=glass: glass strip, small muted text (scope notes)
 * Optional title (SemiBold 14) above the message.
 */
type CalloutTone = "info" | "success" | "warning" | "destructive" | "neutral"
type CalloutAppearance = "filled" | "outline" | "glass"

const calloutVariants = cva("flex w-full", {
  variants: {
    appearance: {
      // Figma radius is 16 (no token): closest radius token is used.
      filled: "items-start gap-3 rounded-block px-4 py-3.5",
      outline: "items-start gap-2 border-t border-dashed border-glass-edge pt-4",
      glass:
        "items-center gap-2 rounded-chart-box border border-glass-edge bg-glass-surface px-3.5 py-2.5",
    },
    tone: {
      info: "",
      success: "",
      warning: "",
      destructive: "",
      neutral: "",
    },
  },
  compoundVariants: [
    { appearance: "filled", tone: "info", className: "bg-info-bg" },
    { appearance: "filled", tone: "success", className: "bg-success-bg" },
    { appearance: "filled", tone: "warning", className: "bg-warning-bg" },
    { appearance: "filled", tone: "destructive", className: "bg-destructive-bg" },
    { appearance: "filled", tone: "neutral", className: "bg-glass-surface" },
  ],
})

const toneIcon: Record<CalloutTone, { name: IconName; className: string }> = {
  info: { name: "info", className: "text-info" },
  success: { name: "check-circle", className: "text-success" },
  warning: { name: "alert", className: "text-warning" },
  destructive: { name: "x-circle", className: "text-destructive" },
  neutral: { name: "info", className: "text-text-muted" },
}

type CalloutProps = Omit<React.ComponentProps<"div">, "title"> & {
  tone?: CalloutTone
  appearance?: CalloutAppearance
  title?: React.ReactNode
  /** Override the tone icon; `null` hides it. */
  icon?: IconName | null
}

function Callout({
  tone = "info",
  appearance = "filled",
  title,
  icon,
  className,
  children,
  role,
  ...props
}: CalloutProps) {
  const isFilled = appearance === "filled"
  const iconName = icon === undefined ? toneIcon[tone].name : icon
  const messageClass = isFilled
    ? cn("text-body", tone === "neutral" ? "text-text-secondary" : "text-text")
    : "text-hint leading-4 text-text-muted"

  return (
    <div
      data-slot="callout"
      role={role ?? (tone === "destructive" ? "alert" : "status")}
      className={cn(calloutVariants({ appearance, tone }), className)}
      {...props}
    >
      {iconName && (
        <Icon
          name={iconName}
          size={isFilled ? 20 : 16}
          className={cn(!isFilled && "mt-px", toneIcon[tone].className)}
        />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 break-words">
        {title && <p className="text-body font-semibold text-text">{title}</p>}
        <div className={messageClass}>{children}</div>
      </div>
    </div>
  )
}

export { Callout, type CalloutProps, type CalloutTone, type CalloutAppearance }
