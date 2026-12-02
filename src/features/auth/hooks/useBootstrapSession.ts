import { useEffect, useState } from "react"

import { isSessionRestoreSettled, restoreSession } from "../services/sessionService"
import { useSessionStore } from "../store/sessionStore"

export type BootstrapStatus = "loading" | "authenticated" | "anonymous"

/**
 * Restores the session once per page load (refresh token → access token), then tracks the
 * session store so login/logout flip the status live. Strict Mode safe: the restore is memoized.
 */
export function useBootstrapSession(): { status: BootstrapStatus } {
  const hasProfile = useSessionStore((state) => state.profile !== null)
  const [isRestoring, setIsRestoring] = useState(() => !isSessionRestoreSettled())

  useEffect(() => {
    if (!isRestoring) return
    let isActive = true
    void restoreSession().finally(() => {
      if (isActive) setIsRestoring(false)
    })
    return () => {
      isActive = false
    }
  }, [isRestoring])

  if (isRestoring) return { status: "loading" }
  return { status: hasProfile ? "authenticated" : "anonymous" }
}
