import { useWatch } from "react-hook-form"

import { Icon } from "@/components/ui/icon"
import { TextField } from "@/components/ui/text-field"

import { PasswordRuleList } from "../components/PasswordRuleList"
import { useAuthStrings } from "../components/useAuthStrings"
import { useNewPasswordForm, type NewPasswordFormValues } from "../hooks/useNewPasswordForm"
import { FormMessages } from "./FormMessages"
import { SubmitButton } from "./SubmitButton"
import type { PasswordRuleResult } from "../types/auth.types"
import { errorText } from "./validation"

/**
 * Checks the password against the server policy. Pure and cheap: the form
 * calls it on every render with the typed values, so the parent keeps no
 * mirrored state. The "same in both fields" rule is added by the form.
 */
export type EvaluatePasswordRules = (newPassword: string, currentPassword: string) => PasswordRuleResult[]

interface NewPasswordFormProps {
  onSubmit: (values: NewPasswordFormValues) => void
  evaluateRules: EvaluatePasswordRules
  /** Policies still loading: the list shows a loading line and submit stays disabled. */
  rulesLoading: boolean
  /** Adds the "Current password" field (expired-password screen). */
  requireCurrentPassword?: boolean
  isPending?: boolean
  errorMessage?: string
  infoMessage?: string
}

const KEY_ICON = <Icon name="key" size={20} />

/** New password (Figma 145:60325): new + confirm, live rule list, save. */
export function NewPasswordForm({
  onSubmit,
  evaluateRules,
  rulesLoading,
  requireCurrentPassword = false,
  isPending = false,
  errorMessage,
  infoMessage,
}: NewPasswordFormProps) {
  const t = useAuthStrings()
  const { register, control, handleSubmit, formState, setError } = useNewPasswordForm(requireCurrentPassword)
  const [currentPassword, newPassword, confirmPassword] = useWatch({
    control,
    name: ["currentPassword", "newPassword", "confirmPassword"],
  })
  const { errors } = formState

  const matchRule: PasswordRuleResult = {
    code: "MATCH",
    meaning: t.newPassword.matchRule,
    passed: newPassword.length > 0 && newPassword === confirmPassword,
  }
  const rules = rulesLoading ? [] : [...evaluateRules(newPassword, currentPassword), matchRule]
  const allRulesPassed = rules.every((rule) => rule.passed)
  // The "rules not met" note disappears as soon as the rules pass.
  const rulesError = allRulesPassed ? undefined : errorText(t.validation, errors.root)

  const handleValid = (values: NewPasswordFormValues) => {
    if (!allRulesPassed) return setError("root", { message: "rulesNotMet" })
    onSubmit(values)
  }

  return (
    <form noValidate onSubmit={handleSubmit(handleValid)} className="flex flex-col gap-5">
      <div className="flex flex-col gap-4">
        {requireCurrentPassword && (
          <TextField
            shape="pill"
            type="password"
            label={t.newPassword.currentLabel}
            placeholder={t.newPassword.currentPlaceholder}
            leadingIcon={KEY_ICON}
            autoComplete="current-password"
            error={errorText(t.validation, errors.currentPassword)}
            {...register("currentPassword")}
          />
        )}
        <TextField
          shape="pill"
          type="password"
          label={t.newPassword.newLabel}
          placeholder={t.newPassword.newPlaceholder}
          leadingIcon={KEY_ICON}
          autoComplete="new-password"
          error={errorText(t.validation, errors.newPassword)}
          {...register("newPassword")}
        />
        <TextField
          shape="pill"
          type="password"
          label={t.newPassword.confirmLabel}
          placeholder={t.newPassword.confirmPlaceholder}
          leadingIcon={KEY_ICON}
          autoComplete="new-password"
          error={errorText(t.validation, errors.confirmPassword)}
          {...register("confirmPassword")}
        />
        <PasswordRuleList rules={rules} isLoading={rulesLoading} showStatus={newPassword.length > 0} />
      </div>
      <SubmitButton isPending={isPending} disabled={rulesLoading}>
        {t.newPassword.submit}
      </SubmitButton>
      <FormMessages
        errorMessage={errorMessage ?? rulesError}
        infoMessage={infoMessage}
      />
    </form>
  )
}
