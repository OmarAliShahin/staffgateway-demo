import { ApiError, createApiError, isRequestCanceled, normalizeApiError } from "@/api/apiError"
import { apiClient } from "@/api/client"
import { parseTokenPayload } from "@/api/tokenParsing"
import { setAccessToken } from "@/api/tokenStore"
import type { ApiEnvelope } from "@/api/types"
import { APP_VERSION } from "@/config/appVersion"

import { AUTH_ENDPOINTS } from "../api/authEndpoints"
import type { LoginRequestDto, LoginResponseDataDto, LoginUserDataDto, VerifyLoginOtpRequestDto } from "../types/authDto.types"
import type { LoginCredentials, LoginOtpChallenge, LoginResult, SessionProfile, VerifyLoginOtpInput } from "../types/auth.types"
import { hasLoginToken, isOtpRequired, mapOtpChallenge } from "../utils/authMappers"
import { applyLoginSession } from "./sessionService"

const PASSWORD_EXPIRED_CODE = 402

type LoginResponse =
  | { kind: "data"; data: LoginResponseDataDto }
  | { kind: "expired" }

/** Password expired: HTTP 402 (or envelope responseCode 402) whose body carries a token. */
function readExpiredToken(error: ApiError) {
  const isExpired = error.status === PASSWORD_EXPIRED_CODE || error.responseCode === PASSWORD_EXPIRED_CODE
  return isExpired ? parseTokenPayload(error.payload) : null
}

async function postLogin(credentials: LoginCredentials, signal?: AbortSignal): Promise<LoginResponse> {
  const body: LoginRequestDto = { userName: credentials.userName, password: credentials.password }
  try {
    const { data } = await apiClient.post<ApiEnvelope<LoginResponseDataDto>>(AUTH_ENDPOINTS.login, body, {
      skipAuth: true,
      signal,
    })
    if (data.responseCode === PASSWORD_EXPIRED_CODE) {
      throw new ApiError({
        message: data.responseMessage,
        status: null,
        code: "PASSWORD_EXPIRED",
        responseCode: PASSWORD_EXPIRED_CODE,
        payload: data,
      })
    }
    return { kind: "data", data: data.data }
  } catch (error) {
    if (isRequestCanceled(error)) throw error
    const apiError = normalizeApiError(error)
    const expiredToken = readExpiredToken(apiError)
    if (!expiredToken) throw apiError
    // The expired-password token authorizes `POST /selfservice/password/change` only.
    setAccessToken(expiredToken)
    return { kind: "expired" }
  }
}

export async function login(credentials: LoginCredentials, signal?: AbortSignal): Promise<LoginResult> {
  const response = await postLogin(credentials, signal)
  if (response.kind === "expired") return response
  if (isOtpRequired(response.data)) return { kind: "otp", ...mapOtpChallenge(response.data) }
  if (!hasLoginToken(response.data)) throw createApiError("INVALID_RESPONSE", null, response.data)
  return { kind: "success", session: applyLoginSession(response.data, credentials.rememberMe) }
}

/** There is no resend endpoint: the backend re-sends the OTP when `/Login` is called again. */
export async function resendLoginOtp(credentials: LoginCredentials, signal?: AbortSignal): Promise<LoginOtpChallenge> {
  const response = await postLogin(credentials, signal)
  if (response.kind === "data" && isOtpRequired(response.data)) return mapOtpChallenge(response.data)
  throw createApiError("INVALID_RESPONSE", null, response)
}

export async function verifyLoginOtp(input: VerifyLoginOtpInput, signal?: AbortSignal): Promise<SessionProfile> {
  const { rememberMe, ...otpInput } = input
  const body: VerifyLoginOtpRequestDto = { ...otpInput, appVersion: APP_VERSION }
  const { data } = await apiClient.post<ApiEnvelope<LoginUserDataDto>>(AUTH_ENDPOINTS.verifyLoginOtp, body, {
    skipAuth: true,
    signal,
  })
  if (!hasLoginToken(data.data)) throw createApiError("INVALID_RESPONSE", data.responseMessage, data)
  return applyLoginSession(data.data, rememberMe)
}
