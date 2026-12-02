/*
 * Token storage.
 *
 * - Access token: memory only.
 * - Refresh token: localStorage or sessionStorage (`sg-refresh-token`, see "Remember me"). Deviation from docs/apiLayer.md, which
 *   assumes an HttpOnly cookie: this backend takes `{ refreshToken }` in the body of
 *   `POST /refresh` and sets no cookie, so persisting it is the only way to survive a reload.
 * - Password-reset token (forgot flow step 2): memory only; lost on reload by design.
 */

export const AUTH_LOGOUT_EVENT = "auth:logout"

const REFRESH_TOKEN_KEY = "sg-refresh-token"
const DEFAULT_TOKEN_TYPE = "Bearer"

export interface AccessTokenInput {
  accessToken: string
  tokenType?: string | null
  /** Epoch ms; `null` when unknown. */
  expiresAt?: number | null
}

let accessToken: string | null = null
let accessTokenType = DEFAULT_TOKEN_TYPE
let accessTokenExpiresAt: number | null = null
let resetAuthorization: string | null = null

function toAuthorization(token: string, tokenType?: string | null): string {
  return `${tokenType?.trim() || DEFAULT_TOKEN_TYPE} ${token}`
}

/* --------------------------------------------------------------- access */

export function setAccessToken(input: AccessTokenInput): void {
  accessToken = input.accessToken
  accessTokenType = input.tokenType?.trim() || DEFAULT_TOKEN_TYPE
  accessTokenExpiresAt = input.expiresAt ?? null
}

export function getAccessToken(): string | null {
  return accessToken
}

export function getAccessTokenExpiresAt(): number | null {
  return accessTokenExpiresAt
}

/** `"<tokenType> <accessToken>"`, or `null` when signed out. */
export function getAuthorizationHeader(): string | null {
  return accessToken ? toAuthorization(accessToken, accessTokenType) : null
}

export function clearAccessToken(): void {
  accessToken = null
  accessTokenType = DEFAULT_TOKEN_TYPE
  accessTokenExpiresAt = null
}

/* -------------------------------------------------------------- refresh */

/*
 * "Remember me" picks the storage: localStorage survives closing the browser, sessionStorage
 * ends with the tab. A rotated token (no `remember` given) stays where the current one lives.
 */
function readStorage(storage: () => Storage): string | null {
  try {
    return storage().getItem(REFRESH_TOKEN_KEY)
  } catch {
    return null
  }
}

function removeFromStorage(storage: () => Storage): void {
  try {
    storage().removeItem(REFRESH_TOKEN_KEY)
  } catch {
    /* storage unavailable: nothing to clear */
  }
}

const persistent = () => localStorage
const perTab = () => sessionStorage

export function getRefreshToken(): string | null {
  return readStorage(persistent) ?? readStorage(perTab)
}

export function setRefreshToken(token: string, remember?: boolean): void {
  const keep = remember ?? readStorage(persistent) !== null
  removeFromStorage(keep ? perTab : persistent)
  try {
    ;(keep ? persistent : perTab)().setItem(REFRESH_TOKEN_KEY, token)
  } catch {
    /* storage unavailable: the session just won't survive a reload */
  }
}

export function clearRefreshToken(): void {
  removeFromStorage(persistent)
  removeFromStorage(perTab)
}

/* ---------------------------------------------------------------- reset */

export function setResetToken(token: { accessToken: string; tokenType?: string | null }): void {
  resetAuthorization = toAuthorization(token.accessToken, token.tokenType)
}

/** `"<tokenType> <accessToken>"` for the forgot-password flow, or `null`. */
export function getResetToken(): string | null {
  return resetAuthorization
}

export function clearResetToken(): void {
  resetAuthorization = null
}

/* --------------------------------------------------------------- logout */

export function clearAllTokens(): void {
  clearAccessToken()
  clearRefreshToken()
  clearResetToken()
}

/** Clears every token and notifies listeners (the router layer clears caches and navigates). */
export function dispatchAuthLogout(): void {
  clearAllTokens()
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(AUTH_LOGOUT_EVENT))
  }
}

export function subscribeAuthLogout(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {}
  window.addEventListener(AUTH_LOGOUT_EVENT, listener)
  return () => window.removeEventListener(AUTH_LOGOUT_EVENT, listener)
}
