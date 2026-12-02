/** Paths of the auth screens and the signed-in landing page. The router and screens share these. */
export const AUTH_ROUTES = {
  home: "/",
  login: "/login",
  loginOtp: "/login-otp",
  passwordExpired: "/password-expired",
  forgotPassword: "/forget",
  resetOtp: "/otp-verification",
  newPassword: "/create-new-password",
  passwordChanged: "/success-password",
} as const
