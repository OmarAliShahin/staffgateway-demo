import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

import { AuthWave } from "./AuthWave"
import { LanguageCard } from "./LanguageCard"

interface AuthLayoutProps {
  /**
   * `start`: the 440px column sits toward the inline start on desktop
   * (Figma: 133px inset at 1440). `center`: centered (password changed).
   * Phones and tablets always center the column.
   */
  align?: "start" | "center"
  /** Renders the "Change language" card under the main card. */
  showLanguageCard?: boolean
  children: ReactNode
}

/** Shared frame of every auth screen: auth gradient, bottom wave, card column. */
export function AuthLayout({ align = "start", showLanguageCard = false, children }: AuthLayoutProps) {
  return (
    <div className="relative isolate flex min-h-dvh overflow-hidden bg-linear-to-b from-auth-top to-background to-60%">
      <AuthWave />
      <main
        className={cn(
          "relative flex w-full flex-col items-center justify-center px-page-mobile py-8 md:p-page",
          align === "start" && "lg:items-start lg:ps-auth-inset"
        )}
      >
        <div className="flex w-full max-w-auth flex-col gap-3">
          {children}
          {showLanguageCard && <LanguageCard />}
        </div>
      </main>
    </div>
  )
}
