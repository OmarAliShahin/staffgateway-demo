import { Navigate, Outlet, useLocation } from "react-router"

import { useBootstrapSession } from "../hooks/useBootstrapSession"
import { AUTH_ROUTES } from "../routes"

/** Signed-in routes. Signed-out visitors go to /login (the attempted location rides along). */
export function RequireAuth() {
  const { status } = useBootstrapSession()
  const location = useLocation()

  if (status === "loading") return null
  if (status === "anonymous") return <Navigate to={AUTH_ROUTES.login} replace state={{ from: location }} />
  return <Outlet />
}
