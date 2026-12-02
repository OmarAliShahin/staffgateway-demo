import { useQuery } from "@tanstack/react-query"

import { toApiError } from "@/api/apiError"

import { authKeys } from "../api/authKeys"
import { getPasswordPolicies } from "../services/passwordService"
import type { PasswordPolicyMode, PasswordRule } from "../types/auth.types"

const EMPTY: PasswordRule[] = []

/**
 * Password rules for the given mode. Keep submit disabled until `isLoaded`: an empty rule list
 * would otherwise let any password through.
 */
export function usePasswordPolicies(mode: PasswordPolicyMode, options: { enabled?: boolean } = {}) {
  const query = useQuery({
    queryKey: authKeys.passwordPolicies(mode),
    queryFn: ({ signal }) => getPasswordPolicies(mode, signal),
    enabled: options.enabled ?? true,
    retry: false,
    // Reset-mode rules are tied to a one-off reset token: never serve them from cache later.
    gcTime: mode === "reset" ? 0 : undefined,
  })

  return {
    rules: query.data ?? EMPTY,
    isLoading: query.isLoading,
    isLoaded: query.isSuccess,
    isError: query.isError,
    error: toApiError(query.error),
    refetch: query.refetch,
  }
}
