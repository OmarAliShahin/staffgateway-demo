import { createBrowserRouter, Navigate } from "react-router"

import { GuestOnly } from "@/features/auth/components/GuestOnly"
import { RequireAuth } from "@/features/auth/components/RequireAuth"
import { ForgotPasswordPage } from "@/features/auth/pages/ForgotPasswordPage"
import { LoginOtpPage } from "@/features/auth/pages/LoginOtpPage"
import { LoginPage } from "@/features/auth/pages/LoginPage"
import { NewPasswordPage } from "@/features/auth/pages/NewPasswordPage"
import { PasswordExpiredPage } from "@/features/auth/pages/PasswordExpiredPage"
import { PasswordResetSuccessPage } from "@/features/auth/pages/PasswordResetSuccessPage"
import { ResetOtpPage } from "@/features/auth/pages/ResetOtpPage"
import { SignedInPage } from "@/features/auth/pages/SignedInPage"
import { AUTH_ROUTES } from "@/features/auth/routes"

import { RootLayout } from "./RootLayout"

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        element: <RequireAuth />,
        children: [{ path: AUTH_ROUTES.home, element: <SignedInPage /> }],
      },
      {
        element: <GuestOnly />,
        children: [
          { path: AUTH_ROUTES.login, element: <LoginPage /> },
          { path: AUTH_ROUTES.loginOtp, element: <LoginOtpPage /> },
          { path: AUTH_ROUTES.passwordExpired, element: <PasswordExpiredPage /> },
          { path: AUTH_ROUTES.forgotPassword, element: <ForgotPasswordPage /> },
          { path: AUTH_ROUTES.resetOtp, element: <ResetOtpPage /> },
          { path: AUTH_ROUTES.newPassword, element: <NewPasswordPage /> },
          { path: AUTH_ROUTES.passwordChanged, element: <PasswordResetSuccessPage /> },
        ],
      },
      { path: "*", element: <Navigate to={AUTH_ROUTES.login} replace /> },
    ],
  },
])
