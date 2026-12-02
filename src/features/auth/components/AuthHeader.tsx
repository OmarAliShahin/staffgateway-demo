import { Button } from "@/components/ui/button"
import { Icon } from "@/components/ui/icon"

import { BrandLogo } from "./BrandLogo"
import { useAuthStrings } from "./useAuthStrings"

interface AuthHeaderProps {
  /** Shows the back icon button before the logo. */
  onBack?: () => void
}

/** Card header: optional back button + StaffGateway logo (Figma 227:846912). */
export function AuthHeader({ onBack }: AuthHeaderProps) {
  const t = useAuthStrings()

  return (
    <div className="flex items-center gap-2.5">
      {onBack && (
        <Button type="button" variant="ghost" size="icon" aria-label={t.back} onClick={onBack}>
          <Icon name="arrow-left" size={18} className="rtl:rotate-180" />
        </Button>
      )}
      <BrandLogo />
    </div>
  )
}
