import { useMutation } from "@tanstack/react-query"

import { toApiError } from "@/api/apiError"

import { resendPasswordResetOtp } from "../services/passwordService"
import type { PasswordResetIdentity } from "../types/auth.types"

/** Resolves with `{ message }`; rejects when the backend reports `forgetPassResponse.status === false`. */
export function useResendPasswordResetOtp() {
  const mutation = useMutation({
    mutationFn: (identity: PasswordResetIdentity) => resendPasswordResetOtp(identity),
    meta: { skipGlobalErrorToast: true },
  })

  return {
    resendPasswordResetOtp: mutation.mutate,
    isPending: mutation.isPending,
    error: toApiError(mutation.error),
    reset: mutation.reset,
  }
}
