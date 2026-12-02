import { useNavigate } from "react-router"

import type { OtpFormValues } from "../hooks/useOtpForm"
import { useResendLoginOtp } from "../hooks/useResendLoginOtp"
import { useVerifyLoginOtp } from "../hooks/useVerifyLoginOtp"
import { AUTH_ROUTES } from "../routes"
import { useAuthFlowStore } from "../store/authFlowStore"
import { toMessage } from "../utils/authFormMappers"

/** Login OTP. `challenge` is null when the screen is opened directly (the page redirects). */
export function useLoginOtpScreen() {
  const navigate = useNavigate()
  const challenge = useAuthFlowStore((state) => state.loginChallenge)
  const setLoginChallenge = useAuthFlowStore((state) => state.setLoginChallenge)
  const verify = useVerifyLoginOtp()
  const resend = useResendLoginOtp()

  const handleSubmit = ({ otp }: OtpFormValues) => {
    if (!challenge) return
    resend.reset()
    const { credentials, userId } = challenge
    verify.verifyLoginOtp(
      { username: credentials.userName, otp, userId, rememberMe: credentials.rememberMe },
      { onSuccess: () => void navigate(AUTH_ROUTES.home, { replace: true }) },
    )
  }

  // No resend endpoint: calling /Login again sends a new code and returns a new userId.
  const handleResend = () => {
    if (!challenge) return
    verify.reset()
    const { credentials } = challenge
    resend.resendLoginOtp(credentials, { onSuccess: (next) => setLoginChallenge({ ...next, credentials }) })
  }

  return {
    challenge,
    handleSubmit,
    handleResend,
    handleBack: () => void navigate(AUTH_ROUTES.login),
    isPending: verify.isPending,
    isResending: resend.isPending,
    errorMessage: toMessage(verify.error ?? resend.error),
    infoMessage: toMessage(challenge?.message),
  }
}
