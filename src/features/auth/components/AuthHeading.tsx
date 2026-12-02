import type { ReactNode } from "react"

interface AuthHeadingProps {
  title: ReactNode
  subtitle?: ReactNode
}

/** Figma "auth-head": Light 44 display title + muted Body subtitle. */
export function AuthHeading({ title, subtitle }: AuthHeadingProps) {
  return (
    <div className="flex flex-col gap-1 break-words">
      <h1 className="text-display text-text">{title}</h1>
      {subtitle && <p className="text-body text-text-muted">{subtitle}</p>}
    </div>
  )
}
