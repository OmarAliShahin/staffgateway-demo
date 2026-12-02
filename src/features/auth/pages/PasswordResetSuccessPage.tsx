import { useCallback, useEffect } from "react"
import { useNavigate } from "react-router"

import { Button } from "@/components/ui/button"
import { Icon } from "@/components/ui/icon"

import { AuthCard } from "../components/AuthCard"
import { AuthHeader } from "../components/AuthHeader"
import { AuthHeading } from "../components/AuthHeading"
import { AuthLayout } from "../components/AuthLayout"
import { SuccessBadge } from "../components/SuccessBadge"
import { useAuthStrings } from "../components/useAuthStrings"
import { useCountdown } from "../hooks/useCountdown"
import { AUTH_ROUTES } from "../routes"
import { useAuthFlowStore } from "../store/authFlowStore"

const REDIRECT_SECONDS = 4

export function PasswordResetSuccessPage() {
  const t = useAuthStrings().success
  const navigate = useNavigate()
  const clearAuthFlow = useAuthFlowStore((state) => state.clearAuthFlow)
  // The flow is finished: drop its hand-off data (the expired flow holds the old password).
  useEffect(() => clearAuthFlow(), [clearAuthFlow])
  const goToLogin = useCallback(() => navigate(AUTH_ROUTES.login, { replace: true }), [navigate])
  const countdown = useCountdown(REDIRECT_SECONDS, { onComplete: goToLogin })

  return (
    <AuthLayout align="center">
      <AuthCard align="center">
        <AuthHeader />
        <SuccessBadge />
        <AuthHeading title={t.title} subtitle={t.subtitle} />
        {countdown.isRunning && (
          <p className="text-hint font-medium text-link">{t.redirecting(countdown.remaining)}</p>
        )}
        <div className="flex w-full flex-col gap-2.5">
          <Button type="button" className="w-full" onClick={goToLogin}>
            <Icon name="arrow-right" size={18} className="rtl:rotate-180" />
            {t.signIn}
          </Button>
          {countdown.isRunning && (
            <Button type="button" variant="ghost" className="w-full" onClick={countdown.stop}>
              {t.stay}
            </Button>
          )}
        </div>
      </AuthCard>
    </AuthLayout>
  )
}
