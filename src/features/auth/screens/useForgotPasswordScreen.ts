import { useNavigate } from "react-router"

import type { ForgotPasswordFormValues } from "../hooks/useForgotPasswordForm"
import { useRequestPasswordResetOtp } from "../hooks/useRequestPasswordResetOtp"
import { AUTH_ROUTES } from "../routes"
import { useAuthFlowStore } from "../store/authFlowStore"
import { toMessage, toPasswordResetIdentity } from "../utils/authFormMappers"

/** Forgot password step 1: request the OTP, then move to its verification. */
export function useForgotPasswordScreen() {
  const navigate = useNavigate()
  const setResetFlow = useAuthFlowStore((state) => state.setResetFlow)
  const { requestPasswordResetOtp, isPending, error } = useRequestPasswordResetOtp()

  const handleSubmit = (values: ForgotPasswordFormValues) => {
    const identity = toPasswordResetIdentity(values)
    requestPasswordResetOtp(identity, {
      onSuccess: ({ maskedPhone, message }) => {
        setResetFlow({ ...identity, maskedPhone, message, otp: null })
        void navigate(AUTH_ROUTES.resetOtp)
      },
    })
  }

  return {
    handleSubmit,
    handleBack: () => void navigate(AUTH_ROUTES.login),
    isPending,
    errorMessage: toMessage(error),
  }
}
