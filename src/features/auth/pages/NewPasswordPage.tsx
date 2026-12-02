import { Navigate } from "react-router"

import { AuthCard } from "../components/AuthCard"
import { AuthHeader } from "../components/AuthHeader"
import { AuthHeading } from "../components/AuthHeading"
import { AuthLayout } from "../components/AuthLayout"
import { useAuthStrings } from "../components/useAuthStrings"
import { NewPasswordForm } from "../forms/NewPasswordForm"
import { AUTH_ROUTES } from "../routes"
import { useNewPasswordScreen } from "../screens/useNewPasswordScreen"

export function NewPasswordPage() {
  const t = useAuthStrings().newPassword
  const screen = useNewPasswordScreen()

  if (screen.otp === null) return <Navigate to={AUTH_ROUTES.forgotPassword} replace />

  return (
    <AuthLayout>
      <AuthCard>
        <AuthHeader onBack={screen.handleBack} />
        <AuthHeading title={t.title} subtitle={t.subtitle} />
        <NewPasswordForm
          onSubmit={screen.handleSubmit}
          evaluateRules={screen.evaluateRules}
          rulesLoading={screen.rulesLoading}
          isPending={screen.isPending}
          errorMessage={screen.errorMessage}
        />
      </AuthCard>
    </AuthLayout>
  )
}
