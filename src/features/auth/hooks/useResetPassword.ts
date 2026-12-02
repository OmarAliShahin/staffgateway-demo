import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toApiError } from "@/api/apiError"

import { authKeys } from "../api/authKeys"
import { resetPassword } from "../services/passwordService"
import type { ResetPasswordInput } from "../types/auth.types"

/** Forgot step 3. Rejects unless the backend answers `status === true`; clears the reset token on success. */
export function useResetPassword() {
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: (input: ResetPasswordInput) => resetPassword(input),
    meta: { skipGlobalErrorToast: true },
    onSuccess: () => queryClient.removeQueries({ queryKey: authKeys.passwordPolicies("reset") }),
  })

  return {
    resetPassword: mutation.mutate,
    isPending: mutation.isPending,
    error: toApiError(mutation.error),
    reset: mutation.reset,
  }
}
