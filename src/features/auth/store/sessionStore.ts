import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

import type { SessionProfile } from "../types/auth.types"

interface SessionState {
  profile: SessionProfile | null
  setSession: (profile: SessionProfile) => void
  clearSession: () => void
}

/** Who is signed in. Persists the profile only; tokens live in src/api/tokenStore.ts. */
export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      profile: null,
      setSession: (profile) => set({ profile }),
      clearSession: () => set({ profile: null }),
    }),
    {
      name: "sg-session",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ profile: state.profile }),
    },
  ),
)
