/* Domain types the UI consumes. */

export interface SessionProfile {
  userId: number
  employeeId: number
  userName: string
  displayName: string
  jobName: string
  image: string | null
  role: string
  /** Raw backend value ("SUPER_ADMIN" | "CLUSTER_ADMIN" | "FACILITY_ADMIN"), `null` when absent. */
  attendanceRole: string | null
}

export interface LoginCredentials {
  userName: string
  password: string
  /** Keep the session after the browser closes (refresh token in localStorage, else sessionStorage). */
  rememberMe?: boolean
}

export interface LoginOtpChallenge {
  userId: number
  /** Masked phone number the OTP was sent to. */
  maskedPhone: string
  message: string
}

export type LoginResult =
  | { kind: "success"; session: SessionProfile }
  | ({ kind: "otp" } & LoginOtpChallenge)
  /** Password expired: the 402 token is already the in-memory access token; go to change password. */
  | { kind: "expired" }

export interface VerifyLoginOtpInput {
  username: string
  otp: string
  userId: number
  rememberMe?: boolean
}

export interface PasswordResetIdentity {
  username: string
  nationalId: string
}

export interface PasswordResetOtpRequest {
  message: string | null
  otpDeliveryMethod: string | null
  maskedPhone: string | null
}

export interface VerifyPasswordResetOtpInput {
  username: string
  otp: string
}

export interface ResetPasswordInput {
  otp: string
  newPassword: string
}

export interface ChangePasswordInput {
  userName: string
  oldPassword: string
  newPassword: string
}

/** `reset` = forgot flow (reset token); `session` = signed in / expired password (session token). */
export type PasswordPolicyMode = "reset" | "session"

export interface PasswordRule {
  displayOrder: number
  code: string
  meaning: string
  regexp: string | null
}

export interface PasswordRuleResult {
  code: string
  meaning: string
  passed: boolean
}

/** Message returned by a step that has nothing else to report (may be `null`). */
export interface AuthMessage {
  message: string | null
}
