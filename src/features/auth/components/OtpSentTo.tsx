import { useAuthStrings } from "./useAuthStrings"

interface OtpSentToProps {
  /** Masked phone or email from the API; falls back to a generic line. */
  destination?: string
}

/** OTP subtitle: "We sent a 4-digit code to s•••i@staff.example". */
export function OtpSentTo({ destination }: OtpSentToProps) {
  const t = useAuthStrings().otp

  if (!destination) return <>{t.sentToFallback}</>

  return (
    <>
      {t.sentTo}{" "}
      <bdi dir="ltr" className="font-semibold text-link">
        {destination}
      </bdi>
    </>
  )
}
