/** Mirrors the `sg-locale` key written by `LocaleProvider` (src/providers/app-providers.tsx). */
const LOCALE_STORAGE_KEY = "sg-locale"

export type StoredLocale = "en" | "ar"
export type RequestLanguage = "ARABIC" | "AMERICAN"

/** Reads the persisted UI locale outside React (api layer has no access to context). */
export function getStoredLocale(): StoredLocale {
  try {
    return localStorage.getItem(LOCALE_STORAGE_KEY) === "ar" ? "ar" : "en"
  } catch {
    return "en"
  }
}

/** Value for the `Accept-Language` header the backend expects. */
export function getRequestLanguage(): RequestLanguage {
  return getStoredLocale() === "ar" ? "ARABIC" : "AMERICAN"
}
