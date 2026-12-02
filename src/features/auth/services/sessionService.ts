import { normalizeApiError } from "@/api/apiError"
import { refreshAccessToken } from "@/api/refresh"
import { computeExpiresAt } from "@/api/tokenParsing"
import {
  clearAllTokens,
  clearRefreshToken,
  clearResetToken,
  dispatchAuthLogout,
  getRefreshToken,
  setAccessToken,
  setRefreshToken,
} from "@/api/tokenStore"

import { useAuthFlowStore } from "../store/authFlowStore"
import { useSessionStore } from "../store/sessionStore"
import type { LoginUserDataDto } from "../types/authDto.types"
import type { SessionProfile } from "../types/auth.types"
import { mapSessionProfile } from "../utils/authMappers"

export type RestoreSessionResult = "authenticated" | "anonymous"

/** Shared by direct login and login-OTP verification: tokens in, profile into the store. */
export function applyLoginSession(data: LoginUserDataDto, rememberMe = false): SessionProfile {
  const { accessToken, tokenType, refreshToken, expiresIn } = data.token
  setAccessToken({ accessToken, tokenType, expiresAt: computeExpiresAt(accessToken, expiresIn) })
  if (refreshToken) setRefreshToken(refreshToken, rememberMe)
  else clearRefreshToken()
  clearResetToken()

  const profile = mapSessionProfile(data)
  // Drop the login hand-off (it holds the password) in the same tick the profile lands.
  useAuthFlowStore.getState().clearAuthFlow()
  useSessionStore.getState().setSession(profile)
  return profile
}

function clearLocalSession(): void {
  clearAllTokens()
  useSessionStore.getState().clearSession()
}

async function runRestore(): Promise<RestoreSessionResult> {
  const hasProfile = useSessionStore.getState().profile !== null
  if (!getRefreshToken() || !hasProfile) {
    clearLocalSession()
    return "anonymous"
  }
  try {
    await refreshAccessToken()
    return "authenticated"
  } catch (error) {
    // Rejected refresh token: forget it. Network/5xx: keep it so the next reload can retry.
    const { status } = normalizeApiError(error)
    if (status !== null && status >= 400 && status < 500) clearLocalSession()
    else useSessionStore.getState().clearSession()
    return "anonymous"
  }
}

let restorePromise: Promise<RestoreSessionResult> | null = null
let restoreSettled = false

/**
 * Boot-time session restore (refresh token → access token). Memoized for the page lifetime,
 * so Strict Mode's double mount and multiple callers share one request.
 */
export function restoreSession(): Promise<RestoreSessionResult> {
  restorePromise ??= runRestore().finally(() => {
    restoreSettled = true
  })
  return restorePromise
}

export function isSessionRestoreSettled(): boolean {
  return restoreSettled
}

/** Manual sign-out: clears tokens + profile and dispatches `auth:logout`. */
export function performLogout(): void {
  useSessionStore.getState().clearSession()
  dispatchAuthLogout()
}
