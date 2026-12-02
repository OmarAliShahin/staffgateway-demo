import { useNavigate } from "react-router"

import { useLogin } from "../hooks/useLogin"
import type { LoginFormValues } from "../hooks/useLoginForm"
import { AUTH_ROUTES } from "../routes"
import { useAuthFlowStore } from "../store/authFlowStore"
import type { LoginCredentials, LoginResult } from "../types/auth.types"
import { toLoginCredentials, toMessage } from "../utils/authFormMappers"

/** Sign in: branches on the login outcome (signed in, OTP needed, password expired). */
export function useLoginScreen() {
  const navigate = useNavigate()
  const { login, isPending, error } = useLogin()
  const setLoginChallenge = useAuthFlowStore((state) => state.setLoginChallenge)
  const setExpiredPassword = useAuthFlowStore((state) => state.setExpiredPassword)

  const handleResult = (result: LoginResult, credentials: LoginCredentials) => {
    if (result.kind === "success") return navigate(AUTH_ROUTES.home, { replace: true })
    if (result.kind === "otp") {
      const { kind: _kind, ...challenge } = result
      setLoginChallenge({ ...challenge, credentials })
      return navigate(AUTH_ROUTES.loginOtp)
    }
    setExpiredPassword({ userName: credentials.userName, oldPassword: credentials.password })
    return navigate(AUTH_ROUTES.passwordExpired)
  }

  const handleSubmit = (values: LoginFormValues) => {
    const credentials = toLoginCredentials(values)
    login(credentials, { onSuccess: (result) => void handleResult(result, credentials) })
  }

  return { handleSubmit, isPending, errorMessage: toMessage(error) }
}
