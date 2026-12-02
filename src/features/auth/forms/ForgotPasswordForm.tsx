import { Controller } from "react-hook-form"

import { Icon } from "@/components/ui/icon"
import { TextField } from "@/components/ui/text-field"

import { useAuthStrings } from "../components/useAuthStrings"
import {
  NATIONAL_ID_LENGTH,
  useForgotPasswordForm,
  type ForgotPasswordFormValues,
} from "../hooks/useForgotPasswordForm"
import { sanitizeOtpInput } from "../utils/otpNumerals"
import { FormMessages } from "./FormMessages"
import { SubmitButton } from "./SubmitButton"
import { errorText } from "./validation"

interface ForgotPasswordFormProps {
  onSubmit: (values: ForgotPasswordFormValues) => void
  isPending?: boolean
  errorMessage?: string
  infoMessage?: string
  defaultValues?: Partial<ForgotPasswordFormValues>
}

/** Forgot password, step 1 (Figma 145:60197): username + national ID. */
export function ForgotPasswordForm({
  onSubmit,
  isPending = false,
  errorMessage,
  infoMessage,
  defaultValues,
}: ForgotPasswordFormProps) {
  const t = useAuthStrings()
  const { register, control, handleSubmit, formState } = useForgotPasswordForm(defaultValues)
  const { errors } = formState

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <div className="flex flex-col gap-4">
        <TextField
          shape="pill"
          label={t.forgot.usernameLabel}
          placeholder={t.forgot.usernamePlaceholder}
          leadingIcon={<Icon name="user" size={20} />}
          autoComplete="username"
          error={errorText(t.validation, errors.username)}
          {...register("username")}
        />
        <Controller
          control={control}
          name="nationalId"
          render={({ field }) => (
            <TextField
              shape="pill"
              type="password"
              label={t.forgot.nationalIdLabel}
              placeholder={t.forgot.nationalIdPlaceholder}
              hint={t.forgot.nationalIdHint}
              leadingIcon={<Icon name="key" size={20} />}
              inputMode="numeric"
              autoComplete="off"
              maxLength={NATIONAL_ID_LENGTH}
              error={errorText(t.validation, errors.nationalId)}
              name={field.name}
              ref={field.ref}
              value={field.value}
              onBlur={field.onBlur}
              onChange={(event) => field.onChange(sanitizeOtpInput(event.target.value, NATIONAL_ID_LENGTH))}
            />
          )}
        />
      </div>
      <SubmitButton isPending={isPending}>{t.forgot.submit}</SubmitButton>
      <FormMessages errorMessage={errorMessage} infoMessage={infoMessage} />
    </form>
  )
}
