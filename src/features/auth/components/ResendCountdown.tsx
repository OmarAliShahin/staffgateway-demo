import { useAuthStrings } from "./useAuthStrings"

interface ResendCountdownProps {
  /** Seconds left; renders nothing at 0. */
  remaining: number
}

function formatClock(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = String(totalSeconds % 60).padStart(2, "0")
  return `${minutes}:${seconds}`
}

/** "You can ask for a new code in 0:59" (Figma 145:334028). */
export function ResendCountdown({ remaining }: ResendCountdownProps) {
  const t = useAuthStrings().otp

  if (remaining <= 0) return null

  return (
    <p className="text-hint font-medium text-link" aria-live="off">
      {t.resendIn(formatClock(remaining))}
    </p>
  )
}
