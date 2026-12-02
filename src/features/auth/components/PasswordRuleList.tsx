import { Icon, type IconName } from "@/components/ui/icon"
import { cn } from "@/lib/utils"

import type { PasswordRuleResult } from "../types/auth.types"
import { useAuthStrings } from "./useAuthStrings"

interface PasswordRuleListProps {
  rules: PasswordRuleResult[]
  isLoading?: boolean
  /** False until the user types: every rule shows the neutral circle. */
  showStatus: boolean
}

const STATUS: Record<"pending" | "passed" | "failed", { icon: IconName; className: string }> = {
  pending: { icon: "circle", className: "text-text-muted" },
  passed: { icon: "check-circle", className: "text-success" },
  failed: { icon: "x-circle", className: "text-destructive" },
}

function statusOf(rule: PasswordRuleResult, showStatus: boolean) {
  if (!showStatus) return STATUS.pending
  return rule.passed ? STATUS.passed : STATUS.failed
}

/** Figma "auth-rules": "Your password must:" + live check list. */
export function PasswordRuleList({ rules, isLoading = false, showStatus }: PasswordRuleListProps) {
  const t = useAuthStrings().newPassword

  return (
    <div className="flex flex-col gap-2" aria-live="polite">
      <p className="text-hint font-semibold text-text-muted">{t.rulesTitle}</p>
      {isLoading ? (
        <p className="text-body text-text-muted">{t.rulesLoading}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {rules.map((rule) => {
            const status = statusOf(rule, showStatus)
            return (
              <li key={rule.code} className="flex items-start gap-2 text-body text-text-muted">
                <Icon name={status.icon} size={18} className={cn("mt-0.5", status.className)} />
                <span>{rule.meaning}</span>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
