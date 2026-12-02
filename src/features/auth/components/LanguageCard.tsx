import { Button } from "@/components/ui/button"
import { Icon } from "@/components/ui/icon"
import { strings } from "@/i18n/strings"
import { useLocale } from "@/providers/app-providers"

import { useAuthStrings } from "./useAuthStrings"

/**
 * "Change language" glass card under the main auth card (Figma 145:60165).
 * The pill shows the *other* language in its own script.
 */
export function LanguageCard() {
  const { locale, setLocale } = useLocale()
  const t = useAuthStrings()
  const nextLocale = locale === "en" ? "ar" : "en"

  const handleToggle = () => setLocale(nextLocale)

  return (
    <div className="flex items-center justify-between gap-3 rounded-card border border-glass-edge bg-glass-surface px-card-mobile py-4 shadow-lift backdrop-blur-md sm:px-8">
      <p className="text-base font-semibold text-text">{t.changeLanguage}</p>
      <Button
        type="button"
        variant="secondary"
        lang={nextLocale}
        onClick={handleToggle}
        className="px-4 font-normal"
      >
        {strings[locale].language}
        <Icon name="globe" size={20} />
      </Button>
    </div>
  )
}
