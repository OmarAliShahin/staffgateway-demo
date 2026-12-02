import type { ForgotPasswordFormValues } from "../hooks/useForgotPasswordForm"
import type { LoginFormValues } from "../hooks/useLoginForm"
import type { LoginCredentials, PasswordResetIdentity } from "../types/auth.types"

export function toLoginCredentials(values: LoginFormValues): LoginCredentials {
  return { userName: values.username.trim(), password: values.password, rememberMe: values.rememberMe }
}

export function toPasswordResetIdentity(values: ForgotPasswordFormValues): PasswordResetIdentity {
  return { username: values.username.trim(), nationalId: values.nationalId }
}

/** Server message for the callout; `undefined` hides it. */
export function toMessage(value: { message: string } | string | null | undefined): string | undefined {
  const text = typeof value === "string" ? value : value?.message
  return text?.trim() ? text : undefined
}
