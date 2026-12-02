import { AuthCard } from "../components/AuthCard"
import { AuthHeader } from "../components/AuthHeader"
import { AuthHeading } from "../components/AuthHeading"
import { AuthLayout } from "../components/AuthLayout"
import { useAuthStrings } from "../components/useAuthStrings"
import { LoginForm } from "../forms/LoginForm"
import { AUTH_ROUTES } from "../routes"
import { useLoginScreen } from "../screens/useLoginScreen"

export function LoginPage() {
  const t = useAuthStrings().login
  const screen = useLoginScreen()

  return (
    <AuthLayout showLanguageCard>
      <AuthCard>
        <AuthHeader />
        <AuthHeading title={t.title} subtitle={t.subtitle} />
        <LoginForm
          onSubmit={screen.handleSubmit}
          isPending={screen.isPending}
          errorMessage={screen.errorMessage}
          forgotPasswordTo={AUTH_ROUTES.forgotPassword}
        />
      </AuthCard>
    </AuthLayout>
  )
}
