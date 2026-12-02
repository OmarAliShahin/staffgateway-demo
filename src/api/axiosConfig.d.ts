import "axios"

declare module "axios" {
  interface AxiosRequestConfig {
    /**
     * Public auth request (login, OTP, forgot/reset, refresh): no session token is attached,
     * no proactive refresh, and a 401 is a normal credential error (no refresh, no logout).
     */
    skipAuth?: boolean
    /** Internal: set by the request interceptor when the session token was attached. */
    sessionAuth?: boolean
    /** Internal: marks a request already retried after a refresh. */
    retriedAfterRefresh?: boolean
  }
}
