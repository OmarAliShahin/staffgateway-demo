import axios from "axios"

import { getFallbackErrorMessage, isFallbackErrorCode, type FallbackErrorCode } from "./apiErrorMessages"

interface ApiErrorParams {
  message: string
  status: number | null
  code: string
  responseCode?: number | null
  payload?: unknown
  isNetworkError?: boolean
  isTimeout?: boolean
}

/** The single error shape that leaves the api layer. */
export class ApiError extends Error {
  readonly status: number | null
  readonly code: string
  /** `responseCode` from the envelope, when the backend sent one. */
  readonly responseCode: number | null
  /** Raw response body (e.g. login's 402 carries a token in it). */
  readonly payload: unknown
  readonly isNetworkError: boolean
  readonly isTimeout: boolean

  constructor(params: ApiErrorParams) {
    super(params.message)
    this.name = "ApiError"
    this.status = params.status
    this.code = params.code
    this.responseCode = params.responseCode ?? null
    this.payload = params.payload
    this.isNetworkError = params.isNetworkError ?? false
    this.isTimeout = params.isTimeout ?? false
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function readString(source: unknown, key: string): string | null {
  if (!isRecord(source)) return null
  const value = source[key]
  return typeof value === "string" && value.trim() ? value : null
}

/** Builds an ApiError for a failure detected in a service (HTTP 200 with a failure flag, missing token…). */
export function createApiError(
  code: FallbackErrorCode | (string & {}),
  message?: string | null,
  payload?: unknown,
): ApiError {
  const fallbackCode = isFallbackErrorCode(code) ? code : "UNKNOWN_ERROR"
  return new ApiError({
    message: message?.trim() || getFallbackErrorMessage(fallbackCode),
    status: null,
    code,
    payload,
  })
}

export function isRequestCanceled(error: unknown): boolean {
  if (axios.isCancel(error)) return true
  if (error instanceof DOMException && error.name === "AbortError") return true
  return isRecord(error) && error.code === "ERR_CANCELED"
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error

  if (axios.isAxiosError(error)) {
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      const message = getFallbackErrorMessage("TIMEOUT")
      return new ApiError({ message, status: null, code: "TIMEOUT", isTimeout: true })
    }
    if (!error.response) {
      const message = getFallbackErrorMessage("NETWORK_ERROR")
      return new ApiError({ message, status: null, code: "NETWORK_ERROR", isNetworkError: true })
    }
    const { status, data } = error.response
    const responseCode = isRecord(data) && typeof data.responseCode === "number" ? data.responseCode : null
    return new ApiError({
      message:
        readString(data, "responseMessage") ??
        readString(data, "message") ??
        getFallbackErrorMessage("UNKNOWN_ERROR"),
      status,
      code: `HTTP_${status}`,
      responseCode,
      payload: data,
    })
  }

  return new ApiError({
    message: error instanceof Error && error.message ? error.message : getFallbackErrorMessage("UNKNOWN_ERROR"),
    status: null,
    code: "UNKNOWN_ERROR",
  })
}

/** `null` in, `null` out; anything else becomes an ApiError (same instance if it already is one). */
export function toApiError(error: unknown): ApiError | null {
  return error == null ? null : normalizeApiError(error)
}

/** User-facing message for any error (already localized by the backend or the fallbacks). */
export function getApiErrorMessage(error: unknown): string {
  return normalizeApiError(error).message
}
