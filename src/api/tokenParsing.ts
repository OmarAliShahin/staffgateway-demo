export interface ParsedToken {
  accessToken: string
  tokenType: string | null
  refreshToken: string | null
  /** Epoch ms; `null` when neither `expiresIn` nor a JWT `exp` claim is available. */
  expiresAt: number | null
}

type UnknownRecord = Record<string, unknown>

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null
}

function readString(source: UnknownRecord, ...keys: string[]): string | null {
  for (const key of keys) {
    const value = source[key]
    if (typeof value === "string" && value) return value
  }
  return null
}

function readPositiveNumber(source: UnknownRecord, ...keys: string[]): number | null {
  for (const key of keys) {
    const raw = source[key]
    if (raw == null) continue
    const value = Number(raw)
    if (Number.isFinite(value) && value > 0) return value
  }
  return null
}

/** `exp` claim of a JWT in epoch ms, or `null` if the token isn't a decodable JWT. */
export function decodeJwtExpiry(token: string): number | null {
  const segment = token.split(".")[1]
  if (!segment) return null
  try {
    const base64 = segment.replace(/-/g, "+").replace(/_/g, "/")
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=")
    const claims: unknown = JSON.parse(atob(padded))
    if (!isRecord(claims) || typeof claims.exp !== "number") return null
    return claims.exp * 1000
  } catch {
    return null
  }
}

/** Expiry from `expiresIn` (seconds) when given, else from the JWT `exp` claim. */
export function computeExpiresAt(accessToken: string, expiresInSeconds?: number | null): number | null {
  if (expiresInSeconds && expiresInSeconds > 0) return Date.now() + expiresInSeconds * 1000
  return decodeJwtExpiry(accessToken)
}

/**
 * Finds a token in a refresh response, which the backend has returned in several shapes:
 * `data.token`, `token`, `data`, then the root; `accessToken` or `access_token`.
 */
export function parseTokenPayload(body: unknown): ParsedToken | null {
  if (!isRecord(body)) return null
  const data = isRecord(body.data) ? body.data : null
  const candidates = [data?.token, body.token, data, body]

  for (const candidate of candidates) {
    if (!isRecord(candidate)) continue
    const accessToken = readString(candidate, "accessToken", "access_token")
    if (!accessToken) continue
    return {
      accessToken,
      tokenType: readString(candidate, "tokenType", "token_type"),
      refreshToken: readString(candidate, "refreshToken", "refresh_token"),
      expiresAt: computeExpiresAt(accessToken, readPositiveNumber(candidate, "expiresIn", "expires_in")),
    }
  }
  return null
}
