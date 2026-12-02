import { Controller } from "react-hook-form"
import { Link } from "react-router"

import { Checkbox } from "@/components/ui/checkbox"
import { Icon } from "@/components/ui/icon"
import { TextField } from "@/components/ui/text-field"

import { useAuthStrings } from "../components/useAuthStrings"
import { useLoginForm, type LoginFormValues } from "../hooks/useLoginForm"
import { FormMessages } from "./FormMessages"
import { SubmitButton } from "./SubmitButton"
import { errorText } from "./validation"

interface LoginFormProps {
  onSubmit: (values: LoginFormValues) => void
  isPending?: boolean
  /** Server error, shown in the destructive callout. */
  errorMessage?: string
  infoMessage?: string
  /** Prefill, e.g. a remembered username. */
  defaultValues?: Partial<LoginFormValues>
  /** Route of the forgot-password screen. */
  forgotPasswordTo?: string
}

/** Sign in form (Figma 145:60118): username, password, remember me, forgot link. */
export function LoginForm({
  onSubmit,
  isPending = false,
  errorMessage,
  infoMessage,
  defaultValues,
  forgotPasswordTo = "/forget",
}: LoginFormProps) {
  const t = useAuthStrings()
  const { register, control, handleSubmit, formState } = useLoginForm(defaultValues)
  const { errors } = formState

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <div className="flex flex-col gap-4">
        <TextField
          shape="pill"
          label={t.login.usernameLabel}
          placeholder={t.login.usernamePlaceholder}
          leadingIcon={<Icon name="user" size={20} />}
          autoComplete="username"
          error={errorText(t.validation, errors.username)}
          {...register("username")}
        />
        <TextField
          shape="pill"
          type="password"
          label={t.login.passwordLabel}
          placeholder={t.login.passwordPlaceholder}
          leadingIcon={<Icon name="key" size={20} />}
          autoComplete="current-password"
          error={errorText(t.validation, errors.password)}
          {...register("password")}
        />
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <Controller
            control={control}
            name="rememberMe"
            render={({ field }) => (
              <Checkbox
                label={t.login.rememberMe}
                name={field.name}
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(checked === true)}
                onBlur={field.onBlur}
              />
            )}
          />
          <Link
            to={forgotPasswordTo}
            className="inline-flex min-h-8 items-center rounded-pill text-body font-medium text-link outline-none hover:underline focus-visible:outline-2 focus-visible:outline-primary"
          >
            {t.login.forgotPassword}
          </Link>
        </div>
      </div>
      <SubmitButton isPending={isPending}>{t.login.submit}</SubmitButton>
      <FormMessages errorMessage={errorMessage} infoMessage={infoMessage} />
    </form>
  )
}
