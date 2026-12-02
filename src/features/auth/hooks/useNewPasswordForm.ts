import { useMemo } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { msg } from "../forms/validation"

/**
 * `currentPassword` is only validated when the screen asks for it
 * (expired-password flow); otherwise it stays "" and is ignored.
 * Policy rules are not in the schema: they come from the server and are
 * checked live by the form through `evaluateRules`.
 */
export function buildNewPasswordSchema(requireCurrentPassword: boolean) {
  return z
    .object({
      currentPassword: requireCurrentPassword
        ? z.string().min(1, msg("currentPasswordRequired"))
        : z.string(),
      newPassword: z.string().min(1, msg("newPasswordRequired")),
      confirmPassword: z.string().min(1, msg("confirmRequired")),
    })
    .refine((values) => values.newPassword === values.confirmPassword, {
      path: ["confirmPassword"],
      message: msg("passwordsMismatch"),
    })
}

export type NewPasswordFormValues = z.infer<ReturnType<typeof buildNewPasswordSchema>>

export const NEW_PASSWORD_DEFAULTS: NewPasswordFormValues = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
}

export function useNewPasswordForm(requireCurrentPassword: boolean) {
  const schema = useMemo(() => buildNewPasswordSchema(requireCurrentPassword), [requireCurrentPassword])

  return useForm<NewPasswordFormValues>({
    resolver: zodResolver(schema),
    defaultValues: NEW_PASSWORD_DEFAULTS,
    mode: "onTouched",
  })
}
