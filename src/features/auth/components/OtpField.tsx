import type { ChangeEvent } from "react"

import { Icon } from "@/components/ui/icon"
import { TextField } from "@/components/ui/text-field"

import { sanitizeOtpInput } from "../utils/otpNumerals"
import { useAuthStrings } from "./useAuthStrings"

export const OTP_LENGTH = 4

interface OtpFieldProps {
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  error?: string
  disabled?: boolean
  name?: string
}

/**
 * One-time code field (Figma 227:735794): pill text field with the key icon.
 * Accepts Arabic / Persian digits and keeps only 4 Western digits.
 */
export function OtpField({ value, onChange, onBlur, error, disabled, name }: OtpFieldProps) {
  const t = useAuthStrings().otp

  const handleChange = (event: ChangeEvent<HTMLInputElement>) =>
    onChange(sanitizeOtpInput(event.target.value, OTP_LENGTH))

  return (
    <TextField
      shape="pill"
      name={name}
      label={t.codeLabel}
      placeholder={t.codePlaceholder}
      leadingIcon={<Icon name="key" size={20} />}
      value={value}
      onChange={handleChange}
      onBlur={onBlur}
      error={error}
      disabled={disabled}
      inputMode="numeric"
      autoComplete="one-time-code"
      maxLength={OTP_LENGTH}
      autoFocus
    />
  )
}
