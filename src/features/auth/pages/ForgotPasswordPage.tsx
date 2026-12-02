import { AuthCard } from "../components/AuthCard"
import { AuthHeader } from "../components/AuthHeader"
import { AuthHeading } from "../components/AuthHeading"
import { AuthLayout } from "../components/AuthLayout"
import { useAuthStrings } from "../components/useAuthStrings"
import { ForgotPasswordForm } from "../forms/ForgotPasswordForm"
import { useForgotPasswordScreen } from "../screens/useForgotPasswordScreen"

export function ForgotPasswordPage() {
  const t = useAuthStrings().forgot
  const screen = useForgotPasswordScreen()

  return (
    <AuthLayout showLanguageCard>
      <AuthCard>
        <AuthHeader onBack={screen.handleBack} />
        <AuthHeading title={t.title} subtitle={t.subtitle} />
        <ForgotPasswordForm
          onSubmit={screen.handleSubmit}
          isPending={screen.isPending}
          errorMessage={screen.errorMessage}
        />
      </AuthCard>
    </AuthLayout>
  )
}
