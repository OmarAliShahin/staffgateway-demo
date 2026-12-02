import { createApiError } from "@/api/apiError"
import { apiClient } from "@/api/client"
import { clearAccessToken, clearResetToken, getResetToken, setResetToken } from "@/api/tokenStore"
import type { ApiEnvelope } from "@/api/types"

import { AUTH_ENDPOINTS } from "../api/authEndpoints"
import type {
  ChangePasswordRequestDto,
  PasswordRuleDto,
  PasswordStatusDto,
  RequestPasswordResetOtpDto,
  ResetPasswordRequestDto,
  VerifyPasswordResetOtpDto,
} from "../types/authDto.types"
import type {
  AuthMessage,
  ChangePasswordInput,
  PasswordPolicyMode,
  PasswordResetIdentity,
  PasswordResetOtpRequest,
  PasswordRule,
  ResetPasswordInput,
  VerifyPasswordResetOtpInput,
} from "../types/auth.types"
import { useSessionStore } from "../store/sessionStore"
import { mapPasswordRules } from "../utils/authMappers"

/** Reset-token auth for the forgot flow: no session token, explicit `Authorization`. */
function resetAuthConfig(signal?: AbortSignal) {
  const authorization = getResetToken()
  if (!authorization) throw createApiError("RESET_TOKEN_MISSING")
  return { skipAuth: true, headers: { Authorization: authorization }, signal }
}

async function postForgotPassword(identity: PasswordResetIdentity, signal?: AbortSignal) {
  const { data } = await apiClient.post<ApiEnvelope<RequestPasswordResetOtpDto>>(
    AUTH_ENDPOINTS.forgotPassword,
    { username: identity.username, nationalId: identity.nationalId },
    { skipAuth: true, signal },
  )
  return data.data ?? {}
}

/** Forgot step 1. Clears any leftover reset token first. */
export async function requestPasswordResetOtp(
  identity: PasswordResetIdentity,
  signal?: AbortSignal,
): Promise<PasswordResetOtpRequest> {
  clearResetToken()
  const data = await postForgotPassword(identity, signal)
  return {
    message: data.message ?? null,
    otpDeliveryMethod: data.otpDeliveryMethod ?? null,
    maskedPhone: data.employeePhone ?? null,
  }
}

/** Same endpoint as step 1; the resend nests its result under `forgetPassResponse`. */
export async function resendPasswordResetOtp(identity: PasswordResetIdentity, signal?: AbortSignal): Promise<AuthMessage> {
  const data = await postForgotPassword(identity, signal)
  const message = data.message ?? data.forgetPassResponse?.message ?? null
  if (data.forgetPassResponse?.status === false) throw createApiError("RESEND_FAILED", message, data)
  return { message }
}

/** Forgot step 2. Stores the returned reset token in memory. */
export async function verifyPasswordResetOtp(input: VerifyPasswordResetOtpInput, signal?: AbortSignal): Promise<AuthMessage> {
  const { data } = await apiClient.post<ApiEnvelope<VerifyPasswordResetOtpDto>>(
    AUTH_ENDPOINTS.verifyPasswordResetOtp,
    { username: input.username, otp: input.otp },
    { skipAuth: true, signal },
  )
  const token = data.data?.token
  const message = data.data?.message ?? data.responseMessage ?? null
  if (!token?.accessToken) throw createApiError("OTP_INVALID", message, data)
  setResetToken(token)
  return { message }
}

/** `reset` uses the forgot-flow reset token; `session` uses the session (or 402) token. */
export async function getPasswordPolicies(mode: PasswordPolicyMode, signal?: AbortSignal): Promise<PasswordRule[]> {
  const config = mode === "reset" ? resetAuthConfig(signal) : { signal }
  const { data } = await apiClient.get<ApiEnvelope<PasswordRuleDto[]>>(AUTH_ENDPOINTS.passwordPolicies, config)
  return mapPasswordRules(data.data)
}

/** Forgot step 3. The backend answers 200 on failure too: only `status === true` is success. */
export async function resetPassword(input: ResetPasswordInput, signal?: AbortSignal): Promise<AuthMessage> {
  // Number() drops leading zeros ("0123" → 123); kept as the current backend contract expects a number.
  const body: ResetPasswordRequestDto = {
    otp: Number(input.otp),
    newPassword1: input.newPassword,
    newPassword2: input.newPassword,
  }
  const { data } = await apiClient.post<ApiEnvelope<PasswordStatusDto>>(
    AUTH_ENDPOINTS.resetPassword,
    body,
    resetAuthConfig(signal),
  )
  const message = data.data?.message ?? data.responseMessage ?? null
  if (data.data?.status !== true) throw createApiError("RESET_FAILED", message, data)
  clearResetToken()
  return { message }
}

/** Signed-in or expired-password change; authorized by the in-memory access token. */
export async function changePassword(input: ChangePasswordInput, signal?: AbortSignal): Promise<AuthMessage> {
  const body: ChangePasswordRequestDto = {
    userName: input.userName,
    oldPassword: input.oldPassword,
    newPassword1: input.newPassword,
    newPassword2: input.newPassword,
  }
  const { data } = await apiClient.post<ApiEnvelope<PasswordStatusDto>>(AUTH_ENDPOINTS.changePassword, body, { signal })
  const message = data.data?.message ?? data.responseMessage ?? null
  if (data.data?.status === false) throw createApiError("CHANGE_FAILED", message, data)
  // Expired-password flow (no profile): the 402 token is single-purpose; the user signs in again.
  if (!useSessionStore.getState().profile) clearAccessToken()
  return { message }
}
