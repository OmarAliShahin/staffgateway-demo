import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

interface AuthCardProps {
  /** `center` stacks the content centered (success screen). */
  align?: "start" | "center"
  className?: string
  children: ReactNode
}

/**
 * Glass card of the auth column (Figma "card"): 22 radius, glass surface +
 * edge, 32px padding (+1px border = Figma 33), 20px gap.
 */
export function AuthCard({ align = "start", className, children }: AuthCardProps) {
  return (
    <section
      className={cn(
        "flex w-full flex-col gap-5 rounded-card border border-glass-edge bg-glass-surface p-card-mobile shadow-lift backdrop-blur-md sm:p-8",
        align === "center" ? "items-center text-center" : "items-stretch",
        className
      )}
    >
      {children}
    </section>
  )
}
