const ARABIC_INDIC_ZERO = 0x0660 // ٠
const PERSIAN_ZERO = 0x06f0 // ۰

/** Converts Arabic-Indic (٠-٩) and Persian (۰-۹) digits to Western (0-9); other characters are kept. */
export function toWesternDigits(value: string): string {
  return value.replace(/[٠-٩۰-۹]/g, (char) => {
    const code = char.charCodeAt(0)
    const zero = code >= PERSIAN_ZERO ? PERSIAN_ZERO : ARABIC_INDIC_ZERO
    return String(code - zero)
  })
}

/** Normalizes typed OTP input: Western digits only, trimmed to `length`. */
export function sanitizeOtpInput(value: string, length = 4): string {
  return toWesternDigits(value).replace(/\D/g, "").slice(0, length)
}
