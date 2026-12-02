import { Navigate } from "react-router"

import { AuthCard } from "../components/AuthCard"
import { AuthHeader } from "../components/AuthHeader"
import { AuthHeading } from "../components/AuthHeading"
import { AuthLayout } from "../components/AuthLayout"
import { useAuthStrings } from "../components/useAuthStrings"
import { NewPasswordForm } from "../forms/NewPasswordForm"
import { AUTH_ROUTES } from "../routes"
import { usePasswordExpiredScreen } from "../screens/usePasswordExpiredScreen"

/** The current password is already known from the sign-in attempt, so it isn't asked again. */
export function PasswordExpiredPage() {
  const t = useAuthStrings().newPassword
  const screen = usePasswordExpiredScreen()

  if (!screen.context) return <Navigate to={AUTH_ROUTES.login} replace />

  return (
    <AuthLayout>
      <AuthCard>
        <AuthHeader onBack={screen.handleBack} />
        <AuthHeading title={t.expiredTitle} subtitle={t.expiredSubtitle} />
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
