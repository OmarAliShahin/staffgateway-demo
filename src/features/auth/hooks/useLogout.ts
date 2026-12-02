import { performLogout } from "../services/sessionService"

/** Manual sign-out. The router's `auth:logout` listener clears caches and goes to /login. */
export function useLogout() {
  return { logout: performLogout }
}
