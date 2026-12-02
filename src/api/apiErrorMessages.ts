import { getStoredLocale } from "./requestLanguage"

export type FallbackErrorCode =
  | "TIMEOUT"
  | "NETWORK_ERROR"
  | "UNKNOWN_ERROR"
  | "INVALID_RESPONSE"
  | "SESSION_EXPIRED"

/**
 * Fallbacks used only when the backend sends no `responseMessage` (it localizes its own
 * messages from `Accept-Language`). Lives here because the api layer runs outside React.
 */
const MESSAGES: Record<"en" | "ar", Record<FallbackErrorCode, string>> = {
  en: {
    TIMEOUT: "The request timed out. Please try again.",
    NETWORK_ERROR: "Network error. Please check your internet connection.",
    UNKNOWN_ERROR: "Something went wrong. Please try again.",
    INVALID_RESPONSE: "Unexpected response from the server. Please try again.",
    SESSION_EXPIRED: "Your session has expired. Please sign in again.",
  },
  ar: {
    TIMEOUT: "انتهت مهلة الطلب. يرجى المحاولة مرة أخرى.",
    NETWORK_ERROR: "خطأ في الشبكة. يرجى التحقق من اتصالك بالإنترنت.",
    UNKNOWN_ERROR: "حدث خطأ ما. يرجى المحاولة مرة أخرى.",
    INVALID_RESPONSE: "استجابة غير متوقعة من الخادم. يرجى المحاولة مرة أخرى.",
    SESSION_EXPIRED: "انتهت صلاحية الجلسة. يرجى تسجيل الدخول مرة أخرى.",
  },
}

export function isFallbackErrorCode(code: string): code is FallbackErrorCode {
  return Object.hasOwn(MESSAGES.en, code)
}

export function getFallbackErrorMessage(code: FallbackErrorCode): string {
  return MESSAGES[getStoredLocale()][code]
}
