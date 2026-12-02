import { Navigate } from "react-router"

import { AuthCard } from "../components/AuthCard"
import { AuthHeader } from "../components/AuthHeader"
import { AuthHeading } from "../components/AuthHeading"
import { AuthLayout } from "../components/AuthLayout"
import { OtpSentTo } from "../components/OtpSentTo"
import { useAuthStrings } from "../components/useAuthStrings"
import { OtpForm } from "../forms/OtpForm"
import { AUTH_ROUTES } from "../routes"
import { useResetOtpScreen } from "../screens/useResetOtpScreen"

export function ResetOtpPage() {
  const t = useAuthStrings().otp
  const screen = useResetOtpScreen()

  if (!screen.flow) return <Navigate to={AUTH_ROUTES.forgotPassword} replace />

  return (
    <AuthLayout>
      <AuthCard>
        <AuthHeader onBack={screen.handleBack} />
        <AuthHeading
          title={t.title}
          subtitle={<OtpSentTo destination={screen.flow.maskedPhone ?? undefined} />}
        />
        <OtpForm
          onSubmit={screen.handleSubmit}
          onResend={screen.handleResend}
          isPending={screen.isPending}
          isResending={screen.isResending}
          errorMessage={screen.errorMessage}
          infoMessage={screen.infoMessage}
        />
      </AuthCard>
    </AuthLayout>
  )
}
