import { useMutation } from "@tanstack/react-query"

import { toApiError } from "@/api/apiError"

import { login } from "../services/loginService"
import type { LoginCredentials } from "../types/auth.types"

/** Resolves with a `LoginResult` ("success" | "otp" | "expired"); the screen branches on `kind`. */
export function useLogin() {
  const mutation = useMutation({
    mutationFn: (credentials: LoginCredentials) => login(credentials),
    meta: { skipGlobalErrorToast: true },
  })

  return {
    login: mutation.mutate,
    isPending: mutation.isPending,
    error: toApiError(mutation.error),
    reset: mutation.reset,
  }
}
