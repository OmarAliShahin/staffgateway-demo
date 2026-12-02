import axios from "axios"

import { env } from "@/config/env"

import { createApiError, normalizeApiError } from "./apiError"
import { getRequestLanguage } from "./requestLanguage"
import { parseTokenPayload } from "./tokenParsing"
import { getAccessTokenExpiresAt, getRefreshToken, setAccessToken, setRefreshToken } from "./tokenStore"

/** Lives here, not in a feature, because the transport layer owns refresh. */
const REFRESH_ENDPOINT = "/refresh"
const PROACTIVE_REFRESH_WINDOW_MS = 5 * 60_000
const REFRESH_COOLDOWN_MS = 30_000

/** Bare client with no interceptors, so a failing refresh can never loop back into them. */
const refreshClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: env.apiTimeoutMs,
  headers: { "Content-Type": "application/json", Accept: "application/json" },
})

let refreshPromise: Promise<void> | null = null
let lastRefreshAt = 0

async function runRefresh(): Promise<void> {
  const refreshToken = getRefreshToken()
  if (!refreshToken) throw createApiError("SESSION_EXPIRED")

  let body: unknown
  try {
    const response = await refreshClient.post<unknown>(
      REFRESH_ENDPOINT,
      { refreshToken },
      { headers: { "Accept-Language": getRequestLanguage() } },
    )
    body = response.data
  } catch (error) {
    throw normalizeApiError(error)
  }

  const parsed = parseTokenPayload(body)
  if (!parsed) throw createApiError("INVALID_RESPONSE", null, body)

  setAccessToken(parsed)
  if (parsed.refreshToken) setRefreshToken(parsed.refreshToken)
  lastRefreshAt = Date.now()
}

/**
 * Single-flight: concurrent callers (parallel 401s, Strict Mode double boot) share one request.
 * Throws an ApiError on failure; callers decide whether that means logout.
 */
export function refreshAccessToken(): Promise<void> {
  refreshPromise ??= runRefresh().finally(() => {
    refreshPromise = null
  })
  return refreshPromise
}

/** True when the access token expires within 5 minutes and a refresh is possible. */
export function shouldRefreshProactively(): boolean {
  const expiresAt = getAccessTokenExpiresAt()
  if (expiresAt === null || !getRefreshToken()) return false
  if (Date.now() - lastRefreshAt < REFRESH_COOLDOWN_MS) return false
  return expiresAt - Date.now() < PROACTIVE_REFRESH_WINDOW_MS
}
