import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { msg } from "../forms/validation"

export const otpSchema = z.object({
  // Always 4 Western digits: OtpField normalizes Arabic / Persian digits on input.
  otp: z.string().regex(/^\d{4}$/, msg("otpFormat")),
})

export type OtpFormValues = z.infer<typeof otpSchema>

export const OTP_DEFAULTS: OtpFormValues = { otp: "" }

export function useOtpForm() {
  return useForm<OtpFormValues>({
    resolver: zodResolver(otpSchema),
    defaultValues: OTP_DEFAULTS,
    mode: "onSubmit",
  })
}
