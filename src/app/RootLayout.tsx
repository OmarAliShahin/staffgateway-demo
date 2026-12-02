import { useQueryClient } from "@tanstack/react-query"
import { Outlet, useNavigate } from "react-router"

import { useAuthLogoutListener } from "@/features/auth/hooks/useAuthLogoutListener"
import { AUTH_ROUTES } from "@/features/auth/routes"

/** Top of every route: reacts to `auth:logout` (manual sign-out or a failed token refresh). */
export function RootLayout() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  useAuthLogoutListener(() => {
    void queryClient.cancelQueries()
    queryClient.clear()
    void navigate(AUTH_ROUTES.login, { replace: true })
  })

  return <Outlet />
}
