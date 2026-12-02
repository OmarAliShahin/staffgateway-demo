import { useMutation } from "@tanstack/react-query"

import { toApiError } from "@/api/apiError"

import { changePassword } from "../services/passwordService"
import type { ChangePasswordInput } from "../types/auth.types"

/** Signed-in or expired-password change. Rejects when the backend answers `status === false`. */
export function useChangePassword() {
  const mutation = useMutation({
    mutationFn: (input: ChangePasswordInput) => changePassword(input),
    meta: { skipGlobalErrorToast: true },
  })

  return {
    changePassword: mutation.mutate,
    isPending: mutation.isPending,
    error: toApiError(mutation.error),
    reset: mutation.reset,
  }
}
