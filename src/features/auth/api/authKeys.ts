import type { PasswordPolicyMode } from "../types/auth.types"

export const authKeys = {
  all: ["auth"] as const,
  passwordPolicies: (mode: PasswordPolicyMode) => [...authKeys.all, "passwordPolicies", mode] as const,
}
