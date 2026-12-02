import { Controller } from "react-hook-form"

import { Button } from "@/components/ui/button"

import { OtpField } from "../components/OtpField"
import { ResendCountdown } from "../components/ResendCountdown"
import { useAuthStrings } from "../components/useAuthStrings"
import { useCountdown } from "../hooks/useCountdown"
import { useOtpForm, type OtpFormValues } from "../hooks/useOtpForm"
import { FormMessages } from "./FormMessages"
import { SubmitButton } from "./SubmitButton"
import { errorText } from "./validation"

export const RESEND_SECONDS = 60

interface OtpFormProps {
  onSubmit: (values: OtpFormValues) => void
  /** Asks for a new code. The 60s countdown restarts when this is called. */
  onResend: () => void
  isPending?: boolean
  isResending?: boolean
  errorMessage?: string
  infoMessage?: string
}

/** OTP verification (Figma 145:334017), shared by login OTP and reset OTP. */
export function OtpForm({
  onSubmit,
  onResend,
  isPending = false,
  isResending = false,
  errorMessage,
  infoMessage,
}: OtpFormProps) {
  const t = useAuthStrings()
  const { control, handleSubmit, formState } = useOtpForm()
  const countdown = useCountdown(RESEND_SECONDS)

  const handleResend = () => {
    countdown.restart()
    onResend()
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Controller
            control={control}
            name="otp"
            render={({ field }) => (
              <OtpField
                name={field.name}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                error={errorText(t.validation, formState.errors.otp)}
              />
            )}
          />
          <ResendCountdown remaining={countdown.remaining} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <p className="text-body text-text-muted">{t.otp.didntGetCode}</p>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            icon="refresh"
            onClick={handleResend}
            disabled={countdown.isRunning || isResending}
            aria-busy={isResending}
          >
            {t.otp.resend}
          </Button>
        </div>
      </div>
      <SubmitButton isPending={isPending}>{t.otp.submit}</SubmitButton>
      <FormMessages errorMessage={errorMessage} infoMessage={infoMessage} />
    </form>
  )
}
