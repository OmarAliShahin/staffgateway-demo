import type { CSSProperties } from "react"

import logoSymbol from "@/assets/logo/logo-symbol.svg"
import logoTm from "@/assets/logo/logo-tm.svg"
import logoWordmark from "@/assets/logo/logo-wordmark.svg"
import { cn } from "@/lib/utils"

import { useAuthStrings } from "./useAuthStrings"

/**
 * StaffGateway logo (Figma 227:846864, 182×28). The three exported parts are
 * drawn as CSS masks so each one takes its theme color token
 * (`logo-symbol`, `logo-wordmark`; both white in dark mode).
 *
 * Brand artwork never mirrors, so the parts are placed with the physical
 * Figma insets and the box is forced to `ltr`.
 */
const PARTS = [
  { src: logoSymbol, inset: "-0.01% 86.25% 0 0.17%", color: "bg-logo-symbol" },
  { src: logoWordmark, inset: "12.93% 4.62% 0.33% 18.45%", color: "bg-logo-wordmark" },
  { src: logoTm, inset: "19.73% 0.17% 65.6% 95.67%", color: "bg-logo-wordmark" },
] as const

function maskStyle(src: string, inset: string): CSSProperties {
  return {
    inset,
    maskImage: `url("${src}")`,
    maskSize: "100% 100%",
    maskRepeat: "no-repeat",
    WebkitMaskImage: `url("${src}")`,
    WebkitMaskSize: "100% 100%",
    WebkitMaskRepeat: "no-repeat",
  }
}

interface BrandLogoProps {
  className?: string
}

export function BrandLogo({ className }: BrandLogoProps) {
  const t = useAuthStrings()

  return (
    <span
      role="img"
      aria-label={t.brand}
      dir="ltr"
      className={cn("relative block h-7 w-[182px] shrink-0", className)}
    >
      {PARTS.map((part) => (
        <span
          key={part.src}
          aria-hidden="true"
          className={cn("absolute", part.color)}
          style={maskStyle(part.src, part.inset)}
        />
      ))}
    </span>
  )
}
