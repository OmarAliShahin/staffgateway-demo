import { useNavigate } from "react-router"

import type { NewPasswordFormValues } from "../hooks/useNewPasswordForm"
import { usePasswordPolicies } from "../hooks/usePasswordPolicies"
import { useResetPassword } from "../hooks/useResetPassword"
import { AUTH_ROUTES } from "../routes"
import { useAuthFlowStore } from "../store/authFlowStore"
import { toMessage } from "../utils/authFormMappers"
import { evaluatePasswordPolicies } from "../utils/passwordPolicy"

/** Forgot password step 3. `otp` is null until step 2 succeeded (the page redirects). */
export function useNewPasswordScreen() {
  const navigate = useNavigate()
  const flow = useAuthFlowStore((state) => state.resetFlow)
  const otp = flow?.otp ?? null
  const policies = usePasswordPolicies("reset", { enabled: otp !== null })
  const { resetPassword, isPending, error } = useResetPassword()

  const evaluateRules = (newPassword: string) =>
    evaluatePasswordPolicies(policies.rules, newPassword, { mode: "reset", username: flow?.username })

  const handleSubmit = ({ newPassword }: NewPasswordFormValues) => {
    if (otp === null) return
    resetPassword(
      { otp, newPassword },
      { onSuccess: () => void navigate(AUTH_ROUTES.passwordChanged, { replace: true }) },
    )
  }

  return {
    otp,
    evaluateRules,
    rulesLoading: !policies.isLoaded,
    handleSubmit,
    handleBack: () => void navigate(AUTH_ROUTES.forgotPassword),
    isPending,
    errorMessage: toMessage(error ?? policies.error),
  }
}
