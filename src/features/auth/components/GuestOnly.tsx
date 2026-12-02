import { Navigate, Outlet } from "react-router"

import { useBootstrapSession } from "../hooks/useBootstrapSession"
import { AUTH_ROUTES } from "../routes"

/** Sign-in and password screens. A signed-in user is sent to the landing page. */
export function GuestOnly() {
  const { status } = useBootstrapSession()

  if (status === "loading") return null
  if (status === "authenticated") return <Navigate to={AUTH_ROUTES.home} replace />
  return <Outlet />
}
