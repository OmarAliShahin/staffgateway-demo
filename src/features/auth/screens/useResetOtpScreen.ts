import { useNavigate } from "react-router"

import type { OtpFormValues } from "../hooks/useOtpForm"
import { useResendPasswordResetOtp } from "../hooks/useResendPasswordResetOtp"
import { useVerifyPasswordResetOtp } from "../hooks/useVerifyPasswordResetOtp"
import { AUTH_ROUTES } from "../routes"
import { useAuthFlowStore } from "../store/authFlowStore"
import { toMessage } from "../utils/authFormMappers"

/** Forgot password step 2. `flow` is null when opened directly (the page redirects). */
export function useResetOtpScreen() {
  const navigate = useNavigate()
  const flow = useAuthFlowStore((state) => state.resetFlow)
  const updateResetFlow = useAuthFlowStore((state) => state.updateResetFlow)
  const verify = useVerifyPasswordResetOtp()
  const resend = useResendPasswordResetOtp()

  const handleSubmit = ({ otp }: OtpFormValues) => {
    if (!flow) return
    resend.reset()
    verify.verifyPasswordResetOtp(
      { username: flow.username, otp },
      {
        onSuccess: () => {
          updateResetFlow({ otp })
          void navigate(AUTH_ROUTES.newPassword)
        },
      },
    )
  }

  const handleResend = () => {
    if (!flow) return
    verify.reset()
    resend.resendPasswordResetOtp(
      { username: flow.username, nationalId: flow.nationalId },
      { onSuccess: ({ message }) => updateResetFlow({ message }) },
    )
  }

  return {
    flow,
    handleSubmit,
    handleResend,
    handleBack: () => void navigate(AUTH_ROUTES.forgotPassword),
    isPending: verify.isPending,
    isResending: resend.isPending,
    errorMessage: toMessage(verify.error ?? resend.error),
    infoMessage: toMessage(flow?.message),
  }
}
