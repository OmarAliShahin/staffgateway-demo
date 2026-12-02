import { MutationCache, QueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { ApiError, getApiErrorMessage, isRequestCanceled } from "@/api/apiError"

declare module "@tanstack/react-query" {
  interface Register {
    mutationMeta: {
      /** Set when the screen shows the error itself (e.g. inline callout on auth screens). */
      skipGlobalErrorToast?: boolean
    }
  }
}

const MAX_QUERY_RETRIES = 2

function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  if (isRequestCanceled(error)) return false
  // 4xx are final (401 is already handled by the axios interceptor).
  if (error instanceof ApiError && error.status !== null && error.status >= 400 && error.status < 500) {
    return false
  }
  return failureCount < MAX_QUERY_RETRIES
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: false,
      retry: shouldRetryQuery,
    },
    mutations: { retry: false },
  },
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      if (isRequestCanceled(error) || mutation.meta?.skipGlobalErrorToast) return
      toast.error(getApiErrorMessage(error))
    },
  }),
})
