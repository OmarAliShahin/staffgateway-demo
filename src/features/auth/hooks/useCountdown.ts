import { useCallback, useEffect, useRef, useState } from "react"

interface UseCountdownOptions {
  /** Start counting on mount (default true). */
  autoStart?: boolean
  /** Called once when the countdown reaches 0. */
  onComplete?: () => void
}

const TICK_MS = 250

/**
 * Seconds countdown based on a deadline (not tick counting), so it stays
 * accurate when the tab is throttled. The interval is cleared on stop,
 * restart, completion and unmount.
 */
export function useCountdown(seconds: number, { autoStart = true, onComplete }: UseCountdownOptions = {}) {
  const [endsAt, setEndsAt] = useState<number | null>(() => (autoStart ? Date.now() + seconds * 1000 : null))
  const [now, setNow] = useState(() => Date.now())
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    if (endsAt === null) return
    const id = window.setInterval(() => {
      const current = Date.now()
      setNow(current)
      if (current >= endsAt) {
        window.clearInterval(id)
        onCompleteRef.current?.()
      }
    }, TICK_MS)
    return () => window.clearInterval(id)
  }, [endsAt])

  const restart = useCallback(() => {
    const current = Date.now()
    setNow(current)
    setEndsAt(current + seconds * 1000)
  }, [seconds])

  const stop = useCallback(() => setEndsAt(null), [])

  const remaining = endsAt === null ? 0 : Math.max(0, Math.ceil((endsAt - now) / 1000))

  return { remaining, isRunning: remaining > 0, isStopped: endsAt === null, restart, stop }
}
