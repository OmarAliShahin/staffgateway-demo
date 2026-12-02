import type { LoginOtpRequiredDto, LoginResponseDataDto, LoginUserDataDto, PasswordRuleDto } from "../types/authDto.types"
import type { LoginOtpChallenge, PasswordRule, SessionProfile } from "../types/auth.types"

export function isOtpRequired(data: LoginResponseDataDto): data is LoginOtpRequiredDto {
  return "requiresOtpVerification" in data && data.requiresOtpVerification === true
}

export function hasLoginToken(data: LoginResponseDataDto): data is LoginUserDataDto {
  return "token" in data && typeof data.token?.accessToken === "string" && data.token.accessToken !== ""
}

export function mapSessionProfile(data: LoginUserDataDto): SessionProfile {
  return {
    userId: data.p_user_id,
    employeeId: data.employee.id,
    userName: data.userName,
    displayName: data.employee.disp_NAME,
    jobName: data.employee.job_NAME,
    image: data.employee.image,
    role: data.employee.role,
    attendanceRole: data.attendanceRole ?? null,
  }
}

export function mapOtpChallenge(data: LoginOtpRequiredDto): LoginOtpChallenge {
  return { userId: data.userId, maskedPhone: data.employeePhone, message: data.otpMessage }
}

export function mapPasswordRules(data: PasswordRuleDto[] | null | undefined): PasswordRule[] {
  if (!Array.isArray(data)) return []
  return data
    .map(({ displayOrder, code, meaning, regexp }) => ({ displayOrder, code, meaning, regexp }))
    .sort((a, b) => a.displayOrder - b.displayOrder)
}
