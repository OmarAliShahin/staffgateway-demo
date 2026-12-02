import type { PasswordPolicyMode, PasswordRule, PasswordRuleResult } from "../types/auth.types"

export interface PasswordPolicyContext {
  mode: PasswordPolicyMode
  /** Unknown username → `CONT_USER_NAME` passes. */
  username?: string | null
  /** Session mode only: `DU_OLD_PWD` fails when the new password equals it. Unknown → passes. */
  oldPassword?: string | null
}

const MIN_PASSWORD_LENGTH = 8
const MAX_REPEATED_CHARS = 2

function hasRepeatedRun(password: string): boolean {
  let run = 1
  for (let i = 1; i < password.length; i += 1) {
    run = password[i] === password[i - 1] ? run + 1 : 1
    if (run > MAX_REPEATED_CHARS) return true
  }
  return false
}

function testRegex(pattern: string, password: string): boolean {
  try {
    return new RegExp(pattern).test(password)
  } catch {
    return false // malformed regex counts as failed
  }
}

function checkRule(rule: PasswordRule, password: string, context: PasswordPolicyContext): boolean {
  switch (rule.code) {
    case "INVALID_LENGTH":
      return password.length >= MIN_PASSWORD_LENGTH // backend regex ignored on purpose
    case "CONT_USER_NAME": {
      const username = context.username?.trim().toLowerCase()
      return !username || !password.toLowerCase().includes(username)
    }
    case "DU_OLD_PWD":
      return !context.oldPassword || password !== context.oldPassword
    case "CONT_SEQ":
      if (!rule.regexp) return !hasRepeatedRun(password)
      return testRegex(rule.regexp, password)
    default:
      return rule.regexp ? testRegex(rule.regexp, password) : true
  }
}

/**
 * Evaluates backend password rules (docs/auth.md §5, step 3a). `DU_OLD_PWD` is dropped in
 * reset mode (there is no old password). Order follows the input (already sorted by displayOrder).
 */
export function evaluatePasswordPolicies(
  rules: PasswordRule[],
  password: string,
  context: PasswordPolicyContext,
): PasswordRuleResult[] {
  return rules
    .filter((rule) => !(context.mode === "reset" && rule.code === "DU_OLD_PWD"))
    .map((rule) => ({ code: rule.code, meaning: rule.meaning, passed: checkRule(rule, password, context) }))
}

/** True only when rules are loaded and every one passes (an empty list never passes). */
export function isPasswordPolicySatisfied(results: PasswordRuleResult[]): boolean {
  return results.length > 0 && results.every((result) => result.passed)
}
