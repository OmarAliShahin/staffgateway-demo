import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { msg } from "../forms/validation"

export const NATIONAL_ID_LENGTH = 10

export const forgotPasswordSchema = z.object({
  username: z.string().trim().min(1, msg("usernameRequired")),
  // Digits are normalized to 0-9 as the user types (see ForgotPasswordForm).
  nationalId: z
    .string()
    .min(1, msg("nationalIdRequired"))
    .regex(/^[12]\d{9}$/, msg("nationalIdFormat")),
})

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>

export const FORGOT_PASSWORD_DEFAULTS: ForgotPasswordFormValues = { username: "", nationalId: "" }

export function useForgotPasswordForm(defaultValues: Partial<ForgotPasswordFormValues> = {}) {
  return useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { ...FORGOT_PASSWORD_DEFAULTS, ...defaultValues },
    mode: "onTouched",
  })
}
