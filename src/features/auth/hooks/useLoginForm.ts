import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { msg } from "../forms/validation"

export const loginSchema = z.object({
  username: z.string().trim().min(1, msg("usernameRequired")),
  password: z.string().min(1, msg("passwordRequired")),
  rememberMe: z.boolean(),
})

export type LoginFormValues = z.infer<typeof loginSchema>

export const LOGIN_DEFAULTS: LoginFormValues = { username: "", password: "", rememberMe: false }

export function useLoginForm(defaultValues: Partial<LoginFormValues> = {}) {
  return useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { ...LOGIN_DEFAULTS, ...defaultValues },
    mode: "onTouched",
  })
}
