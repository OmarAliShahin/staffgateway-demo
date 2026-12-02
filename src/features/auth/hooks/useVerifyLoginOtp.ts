import { useMutation } from "@tanstack/react-query"

import { toApiError } from "@/api/apiError"

import { verifyLoginOtp } from "../services/loginService"
import type { VerifyLoginOtpInput } from "../types/auth.types"

/** Resolves with the `SessionProfile`; the session is already applied when it does. */
export function useVerifyLoginOtp() {
  const mutation = useMutation({
    mutationFn: (input: VerifyLoginOtpInput) => verifyLoginOtp(input),
    meta: { skipGlobalErrorToast: true },
  })

  return {
    verifyLoginOtp: mutation.mutate,
    isPending: mutation.isPending,
    error: toApiError(mutation.error),
    reset: mutation.reset,
  }
}
