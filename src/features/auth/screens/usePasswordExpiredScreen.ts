import { useNavigate } from "react-router"

import { useChangePassword } from "../hooks/useChangePassword"
import type { NewPasswordFormValues } from "../hooks/useNewPasswordForm"
import { usePasswordPolicies } from "../hooks/usePasswordPolicies"
import { AUTH_ROUTES } from "../routes"
import { useAuthFlowStore } from "../store/authFlowStore"
import { toMessage } from "../utils/authFormMappers"
import { evaluatePasswordPolicies } from "../utils/passwordPolicy"

/** Expired password: the 402 token (already the session token) authorizes the rules and the change. */
export function usePasswordExpiredScreen() {
  const navigate = useNavigate()
  const context = useAuthFlowStore((state) => state.expiredPassword)
  const policies = usePasswordPolicies("session", { enabled: context !== null })
  const { changePassword, isPending, error } = useChangePassword()

  const evaluateRules = (newPassword: string) =>
    evaluatePasswordPolicies(policies.rules, newPassword, {
      mode: "session",
      username: context?.userName,
      oldPassword: context?.oldPassword,
    })

  const handleSubmit = ({ newPassword }: NewPasswordFormValues) => {
    if (!context) return
    changePassword(
      { ...context, newPassword },
      { onSuccess: () => void navigate(AUTH_ROUTES.passwordChanged, { replace: true }) },
    )
  }

  return {
    context,
    evaluateRules,
    rulesLoading: !policies.isLoaded,
    handleSubmit,
    handleBack: () => void navigate(AUTH_ROUTES.login),
    isPending,
    errorMessage: toMessage(error ?? policies.error),
  }
}
