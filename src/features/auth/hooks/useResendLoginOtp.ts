import { useMutation } from "@tanstack/react-query"

import { toApiError } from "@/api/apiError"

import { resendLoginOtp } from "../services/loginService"
import type { LoginCredentials } from "../types/auth.types"

/** Resolves with a fresh `LoginOtpChallenge` (new `userId` + message). */
export function useResendLoginOtp() {
  const mutation = useMutation({
    mutationFn: (credentials: LoginCredentials) => resendLoginOtp(credentials),
    meta: { skipGlobalErrorToast: true },
  })

  return {
    resendLoginOtp: mutation.mutate,
    isPending: mutation.isPending,
    error: toApiError(mutation.error),
    reset: mutation.reset,
  }
}
