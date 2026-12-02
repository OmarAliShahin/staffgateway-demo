/** Relative to `VITE_API_URL`. `POST /refresh` is owned by src/api/refresh.ts. */
export const AUTH_ENDPOINTS = {
  login: "/Login",
  verifyLoginOtp: "/verify-otp",
  forgotPassword: "/forget",
  verifyPasswordResetOtp: "/verify-otp/forget-password",
  passwordPolicies: "/selfservice/password/policies",
  resetPassword: "/selfservice/password/reset",
  changePassword: "/selfservice/password/change",
} as const
