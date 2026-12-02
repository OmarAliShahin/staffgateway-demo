import { useEffect, useEffectEvent } from "react"

import { subscribeAuthLogout } from "@/api/tokenStore"

import { useAuthFlowStore } from "../store/authFlowStore"
import { useSessionStore } from "../store/sessionStore"

/**
 * Runs `onLogout` whenever `auth:logout` fires (manual `performLogout()` or a failed refresh).
 * The session profile is cleared first; the caller clears the query cache and navigates.
 */
export function useAuthLogoutListener(onLogout: () => void): void {
  const handleLogout = useEffectEvent(() => {
    useSessionStore.getState().clearSession()
    useAuthFlowStore.getState().clearAuthFlow()
    onLogout()
  })

  useEffect(() => subscribeAuthLogout(handleLogout), [])
}
