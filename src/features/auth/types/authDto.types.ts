/* API shapes (DTOs) as the backend sends them. See docs/auth.md. Only services/mappers use these. */

export interface LoginRequestDto {
  userName: string
  password: string
}

export interface TokenDto {
  accessToken: string
  tokenType: string
  refreshToken?: string
  /** Seconds. */
  expiresIn?: number
}

export interface LoginUserDataDto {
  p_user_id: number
  userName: string
  attendanceRole?: string | null
  employee: {
    id: number
    d_SEX: string
    disp_NAME: string
    d_TITLE: string
    job_NAME: string
    sex: string
    image: string | null
    role: string
  }
  token: TokenDto
}

export interface LoginOtpRequiredDto {
  employeePhone: string
  otpSent: boolean
  requiresOtpVerification: boolean
  forceUpdate: boolean
  otpMessage: string
  userId: number
  currentVersion: string
}

export type LoginResponseDataDto = LoginUserDataDto | LoginOtpRequiredDto

export interface VerifyLoginOtpRequestDto {
  username: string
  otp: string
  userId: number
  appVersion: string
}

export interface RequestPasswordResetOtpDto {
  message?: string
  otpDeliveryMethod?: string
  employeePhone?: string
  forgetPassResponse?: { status?: boolean; message?: string }
}

export interface VerifyPasswordResetOtpDto {
  message?: string
  status?: boolean
  token?: { accessToken: string; tokenType: string }
}

export interface PasswordRuleDto {
  displayOrder: number
  code: string
  meaning: string
  regexp: string | null
}

export interface PasswordStatusDto {
  status?: boolean
  message?: string
}

export interface ResetPasswordRequestDto {
  otp: number
  newPassword1: string
  newPassword2: string
}

export interface ChangePasswordRequestDto {
  userName: string
  oldPassword: string
  newPassword1: string
  newPassword2: string
}
