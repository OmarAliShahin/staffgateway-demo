import { Callout } from "@/components/ui/callout"

interface FormMessagesProps {
  errorMessage?: string
  infoMessage?: string
}

/** Server error / info banner at the bottom of an auth card (Figma "Callout" slot). */
export function FormMessages({ errorMessage, infoMessage }: FormMessagesProps) {
  if (errorMessage) return <Callout tone="destructive">{errorMessage}</Callout>
  if (infoMessage) return <Callout tone="info">{infoMessage}</Callout>
  return null
}
