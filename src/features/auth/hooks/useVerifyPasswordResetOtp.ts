import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toApiError } from "@/api/apiError"

import { authKeys } from "../api/authKeys"
import { verifyPasswordResetOtp } from "../services/passwordService"
import type { VerifyPasswordResetOtpInput } from "../types/auth.types"

/** Forgot step 2. On success the reset token is stored in memory for step 3. */
export function useVerifyPasswordResetOtp() {
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: (input: VerifyPasswordResetOtpInput) => verifyPasswordResetOtp(input),
    meta: { skipGlobalErrorToast: true },
    // New reset token: never reuse rules fetched with a previous one.
    onSuccess: () => queryClient.removeQueries({ queryKey: authKeys.passwordPolicies("reset") }),
  })

  return {
    verifyPasswordResetOtp: mutation.mutate,
    isPending: mutation.isPending,
    error: toApiError(mutation.error),
    reset: mutation.reset,
  }
}
