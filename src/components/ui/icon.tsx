import * as React from "react"

import alert20 from "@/assets/icons/alert-20.svg"
import arrowLeft18 from "@/assets/icons/arrow-left-18.svg"
import arrowRight18 from "@/assets/icons/arrow-right-18.svg"
import check14 from "@/assets/icons/check-14.svg"
import checkCircle20 from "@/assets/icons/check-circle-20.svg"
import checkCircle24 from "@/assets/icons/check-circle-24.svg"
import chevronDown16 from "@/assets/icons/chevron-down-16.svg"
import circle18 from "@/assets/icons/circle-18.svg"
import eye20 from "@/assets/icons/eye-20.svg"
import globe24 from "@/assets/icons/globe-24.svg"
import info16 from "@/assets/icons/info-16.svg"
import info20 from "@/assets/icons/info-20.svg"
import key20 from "@/assets/icons/key-20.svg"
import mail20 from "@/assets/icons/mail-20.svg"
import plus16 from "@/assets/icons/plus-16.svg"
import plus18 from "@/assets/icons/plus-18.svg"
import refresh16 from "@/assets/icons/refresh-16.svg"
import trash16 from "@/assets/icons/trash-16.svg"
import trash18 from "@/assets/icons/trash-18.svg"
import user20 from "@/assets/icons/user-20.svg"
import xCircle20 from "@/assets/icons/x-circle-20.svg"
import xCircle24 from "@/assets/icons/x-circle-24.svg"
import { cn } from "@/lib/utils"

/**
 * Icons exported from Figma. The SVG files ship with light-mode stroke colors
 * baked in, so they're drawn as a CSS mask filled with `currentColor`:
 * the exact Figma geometry, but the color follows the text token
 * (and therefore light/dark mode).
 *
 * Each icon has a native size; `size` picks the matching Figma export.
 */
const icons = {
  plus: { 16: plus16, 18: plus18 },
  trash: { 16: trash16, 18: trash18 },
  mail: { 20: mail20 },
  eye: { 20: eye20 },
  "chevron-down": { 16: chevronDown16 },
  "arrow-left": { 18: arrowLeft18 },
  "arrow-right": { 18: arrowRight18 },
  user: { 20: user20 },
  key: { 20: key20 },
  globe: { 24: globe24 },
  refresh: { 16: refresh16 },
  info: { 16: info16, 20: info20 },
  alert: { 20: alert20 },
  check: { 14: check14 },
  circle: { 18: circle18 },
  "check-circle": { 20: checkCircle20, 24: checkCircle24 },
  "x-circle": { 20: xCircle20, 24: xCircle24 },
} as const

type IconName = keyof typeof icons
type IconSize = 14 | 16 | 18 | 20 | 24

function pickSource(name: IconName, size: IconSize) {
  const sources = icons[name] as Partial<Record<IconSize, string>>
  if (sources[size]) return sources[size]
  // Fall back to the closest export; the mask scales it cleanly.
  const available = Object.keys(sources).map(Number) as IconSize[]
  const closest = available.sort(
    (a, b) => Math.abs(a - size) - Math.abs(b - size)
  )[0]
  return sources[closest]!
}

type IconProps = Omit<React.ComponentProps<"span">, "children"> & {
  name: IconName
  size?: IconSize
}

function Icon({ name, size = 18, className, style, ...props }: IconProps) {
  const src = pickSource(name, size)
  return (
    <span
      data-slot="icon"
      aria-hidden="true"
      className={cn("inline-block shrink-0 bg-current", className)}
      style={{
        width: size,
        height: size,
        maskImage: `url("${src}")`,
        maskSize: "100% 100%",
        maskRepeat: "no-repeat",
        WebkitMaskImage: `url("${src}")`,
        WebkitMaskSize: "100% 100%",
        WebkitMaskRepeat: "no-repeat",
        ...style,
      }}
      {...props}
    />
  )
}

export { Icon, type IconName, type IconSize }
