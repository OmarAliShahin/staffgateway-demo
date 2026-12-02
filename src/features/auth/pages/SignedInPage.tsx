import { Button } from "@/components/ui/button"

import { AuthCard } from "../components/AuthCard"
import { AuthHeader } from "../components/AuthHeader"
import { AuthHeading } from "../components/AuthHeading"
import { AuthLayout } from "../components/AuthLayout"
import { useAuthStrings } from "../components/useAuthStrings"
import { useLogout } from "../hooks/useLogout"
import { useSessionStore } from "../store/sessionStore"

// Placeholder for "/" until the real landing page exists.
export function SignedInPage() {
  const t = useAuthStrings().home
  const { logout } = useLogout()
  const displayName = useSessionStore((state) => state.profile?.displayName)

  return (
    <AuthLayout align="center">
      <AuthCard align="center">
        <AuthHeader />
        <AuthHeading title={displayName || t.title} subtitle={t.body} />
        <Button type="button" variant="secondary" className="w-full" onClick={logout}>
          {t.signOut}
        </Button>
      </AuthCard>
    </AuthLayout>
  )
}
