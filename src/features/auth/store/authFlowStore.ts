import { create } from "zustand"

import type { LoginCredentials, LoginOtpChallenge } from "../types/auth.types"

/** Login needed an OTP. The credentials are kept because resending means calling `/Login` again. */
export interface LoginChallenge extends LoginOtpChallenge {
  credentials: LoginCredentials
}

/** Login answered 402: the user must change the expired password. */
export interface ExpiredPasswordContext {
  userName: string
  oldPassword: string
}

export interface ResetFlow {
  username: string
  nationalId: string
  maskedPhone: string | null
  message: string | null
  /** Set once the reset OTP is verified (step 3 sends it again). */
  otp: string | null
}

interface AuthFlowState {
  loginChallenge: LoginChallenge | null
  expiredPassword: ExpiredPasswordContext | null
  resetFlow: ResetFlow | null
  setLoginChallenge: (challenge: LoginChallenge) => void
  setExpiredPassword: (context: ExpiredPasswordContext) => void
  setResetFlow: (flow: ResetFlow) => void
  updateResetFlow: (patch: Partial<ResetFlow>) => void
  clearAuthFlow: () => void
}

const EMPTY_FLOW = { loginChallenge: null, expiredPassword: null, resetFlow: null }

/**
 * Hand-off between auth screens. Memory only, on purpose: it holds passwords, so it must not
 * reach router state (browser history) or storage. A reload sends the user back to the flow's
 * first screen, which matches the in-memory reset token.
 */
export const useAuthFlowStore = create<AuthFlowState>()((set) => ({
  ...EMPTY_FLOW,
  setLoginChallenge: (loginChallenge) => set({ ...EMPTY_FLOW, loginChallenge }),
  setExpiredPassword: (expiredPassword) => set({ ...EMPTY_FLOW, expiredPassword }),
  setResetFlow: (resetFlow) => set({ ...EMPTY_FLOW, resetFlow }),
  updateResetFlow: (patch) =>
    set((state) => (state.resetFlow ? { resetFlow: { ...state.resetFlow, ...patch } } : state)),
  clearAuthFlow: () => set(EMPTY_FLOW),
}))
