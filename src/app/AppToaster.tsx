import { Toaster } from "sonner"

import { useLocale, useTheme } from "@/providers/app-providers"

/** Global toasts (mutation errors from the QueryClient), following theme and direction. */
export function AppToaster() {
  const { resolvedTheme } = useTheme()
  const { dir } = useLocale()

  return <Toaster theme={resolvedTheme} dir={dir} position="top-center" richColors closeButton />
}
