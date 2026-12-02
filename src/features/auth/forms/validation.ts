import type { FieldError } from "react-hook-form"

import type { Strings } from "@/i18n/strings"

/** Zod messages in the auth schemas are keys of `strings.<locale>.auth.validation`. */
export type AuthValidationKey = keyof Strings["auth"]["validation"]

/** Typed identity: makes the schema fail to compile on an unknown key. */
export function msg(key: AuthValidationKey): AuthValidationKey {
  return key
}

/** Resolves a field (or root) error to the translated message. */
export function errorText(
  validation: Strings["auth"]["validation"],
  error: Pick<FieldError, "message"> | undefined
): string | undefined {
  const key = error?.message
  if (!key) return undefined
  return key in validation ? validation[key as AuthValidationKey] : key
}
