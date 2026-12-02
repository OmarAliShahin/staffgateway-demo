import { useMutation } from "@tanstack/react-query"

import { toApiError } from "@/api/apiError"

import { requestPasswordResetOtp } from "../services/passwordService"
import type { PasswordResetIdentity } from "../types/auth.types"

/** Forgot step 1. Resolves with `{ message, otpDeliveryMethod, maskedPhone }`. */
export function useRequestPasswordResetOtp() {
  const mutation = useMutation({
    mutationFn: (identity: PasswordResetIdentity) => requestPasswordResetOtp(identity),
    meta: { skipGlobalErrorToast: true },
  })

  return {
    requestPasswordResetOtp: mutation.mutate,
    isPending: mutation.isPending,
    error: toApiError(mutation.error),
    reset: mutation.reset,
  }
}
