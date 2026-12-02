import axios, { type InternalAxiosRequestConfig } from "axios"

import { env } from "@/config/env"

import { isRequestCanceled, normalizeApiError } from "./apiError"
import { refreshAccessToken, shouldRefreshProactively } from "./refresh"
import { getRequestLanguage } from "./requestLanguage"
import { dispatchAuthLogout, getAuthorizationHeader } from "./tokenStore"

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: env.apiTimeoutMs,
  headers: { "Content-Type": "application/json", Accept: "application/json" },
})

/**
 * A request uses the session token unless it is a public auth request (`skipAuth`) or the
 * caller supplied its own `Authorization` (e.g. the password-reset token).
 * Decided once, so a retry keeps the same answer after we set the header ourselves.
 */
function resolveSessionAuth(config: InternalAxiosRequestConfig): boolean {
  config.sessionAuth ??= !config.skipAuth && !config.headers.has("Authorization")
  return config.sessionAuth
}

async function refreshOrLogout(): Promise<void> {
  try {
    await refreshAccessToken()
  } catch (error) {
    dispatchAuthLogout()
    throw normalizeApiError(error)
  }
}

apiClient.interceptors.request.use(async (config) => {
  config.headers.set("Accept-Language", getRequestLanguage())
  if (!resolveSessionAuth(config)) return config

  if (shouldRefreshProactively()) await refreshOrLogout()

  const authorization = getAuthorizationHeader()
  if (authorization) config.headers.set("Authorization", authorization)
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (isRequestCanceled(error)) throw error
    if (!axios.isAxiosError(error)) throw normalizeApiError(error)

    const config = error.config
    const isSessionUnauthorized = error.response?.status === 401 && config?.sessionAuth === true
    if (!config || !isSessionUnauthorized) throw normalizeApiError(error)

    if (config.retriedAfterRefresh) {
      // Still 401 right after a refresh: the session is gone.
      dispatchAuthLogout()
      throw normalizeApiError(error)
    }

    config.retriedAfterRefresh = true
    await refreshOrLogout()
    return apiClient(config)
  },
)
