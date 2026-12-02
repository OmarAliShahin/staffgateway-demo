import { strings } from "@/i18n/strings"
import { useLocale } from "@/providers/app-providers"

/** The `auth` strings for the current locale (re-renders on language change). */
export function useAuthStrings() {
  const { locale } = useLocale()
  return strings[locale].auth
}

export type AuthStrings = ReturnType<typeof useAuthStrings>
