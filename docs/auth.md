# Auth Flow

This document covers login, login OTP, token refresh, forgot/reset password and expired-password change, as the portal implements them today.

All endpoints are relative to `VITE_API_URL`. Unless a section says otherwise, every response is wrapped in the standard envelope:

```ts
type ResponseType<T> = { data: T; responseCode: number; responseMessage: string };
```

## Routes

| Route | Screen | Arrives with (router state) |
|---|---|---|
| `/login` | Login | — |
| `/login-otp` | Login OTP | `{ username, password, userId, employeePhone }` |
| `/password-expired` | Change expired password | `{ userName, oldPassword }` |
| `/forget` | Forgot password, step 1 | — |
| `/otp-verification` | Forgot password, step 2 | `OtpScreenState { username, nationalId, otpDeliveryMethod, employeePhone }` |
| `/create-new-password` | Forgot password, step 3 | `NewPasswordScreenState { username, otp }` |
| `/success-password` | Reset done | — |

These are defined in [NavigationRoutes.tsx](../src/routes/NavigationRoutes.tsx).

```
/login ──► POST /Login ──┬─ token ─────────────► session setup ─► landing page
                         ├─ requiresOtp ─► /login-otp ─► POST /verify-otp ─► session setup
                         └─ 402 expired ─► /password-expired ─► POST /selfservice/password/change

/forget ─► POST /forget ─► /otp-verification ─► POST /verify-otp/forget-password
        ─► /create-new-password ─► GET  selfservice/password/policies
                                ─► POST /selfservice/password/reset ─► /success-password
```

---

## 1. Login: `POST /Login`

The code is in [useLogin.tsx](../src/hooks/queryHooks/auth/useLogin.tsx) and [loginService.ts](../src/services/authServices/loginService.ts). The types are in [loginInterface.ts](../src/types/auth/loginInterface.ts).

**Request** (`LoginRequest`):

```ts
{ userName: string; password: string }
```

**Response** (`LoginApiResponse = LoginResponse | LoginOtpRequiredResponse`). There are three possible outcomes.

### a) Direct success

The response is `LoginResponse`, whose `data` is `userData`:

```ts
{
  p_user_id: number;
  userName: string;
  attendanceRole?: string; // "SUPER_ADMIN" | "CLUSTER_ADMIN" | "FACILITY_ADMIN"
  employee: {
    id: number;
    d_SEX: string;
    disp_NAME: string;
    d_TITLE: string;
    job_NAME: string;
    sex: string;
    image: string | null;
    role: "EMPLOYEE" | "HOD";
  };
  token: {
    accessToken: string;
    tokenType: string;
    refreshToken?: string;
    expiresIn?: number; // seconds
  };
}
```

### b) OTP required

The code treats a response as OTP-required when `data.requiresOtpVerification === true` (see `isOtpRequiredResponse`). It then navigates to `/login-otp`.

```ts
interface LoginOtpRequiredData {
  employeePhone: string; // masked
  otpSent: boolean;
  requiresOtpVerification: boolean;
  forceUpdate: boolean;
  otpMessage: string;
  userId: number;
  currentVersion: string;
}
```

### c) Password expired

This comes back as an error response with `responseCode === 402` and `data.token.accessToken`. The code then:

- sets that token as the default `Authorization: Bearer …` header on `apiInstance`;
- navigates to `/password-expired` with `{ userName, oldPassword }`.

### Other errors

Any other error writes `responseMessage` into the `useAuthErrorStore` banner. A network error with no response writes `error.message` instead.

The service also writes `localStorage.userName` before the response is checked.

---

## 2. Login OTP: `POST /verify-otp`

The code is in [useVerifyLoginOtp.tsx](../src/hooks/queryHooks/auth/useVerifyLoginOtp.tsx), [verifyLoginOtpService.ts](../src/services/authServices/verifyLoginOtpService.ts) and [LoginOtpForm.tsx](../src/components/auth/LoginOtpForm.tsx).

**Request.** The type is `VerifyLoginOtpRequest`, and the service adds `appVersion`:

```ts
{
  username: string;
  otp: string;
  userId: number;
  appVersion: string; // APP_VERSION from src/lib/appVersion.ts, currently "1.0.7"
}
```

- The OTP is 4 digits.
- The resend countdown is 60 seconds.

**Response:** the same as a direct `/Login` success (`LoginResponse`). The session is then set up exactly as for a direct login.

**Resend.** There is no separate endpoint. The screen calls `POST /Login` again with the same `userName` and `password`. It then replaces `userId` with the new value from the response and shows `otpMessage`. This is why the password is carried in router state.

**Errors** write `responseMessage` into the auth error banner, falling back to "Invalid or expired OTP".

---

## 3. Session setup (shared by both login paths)

The code is in [useApplyLoginSession.tsx](../src/hooks/queryHooks/auth/useApplyLoginSession.tsx). It does the following:

1. **Zustand store:** calls `login(token, user, userId, employeeId, false, expiresIn ?? 86400)`.
2. **Role:** `attendanceRole` goes through `normalizeRole`. A missing or unknown value means no privileges.
3. **JWT claims:** decodes `clusterId`, `facilityId` and `isMultipleFacilityAdmin` from the token ([jwt.ts](../src/lib/jwt.ts)), then sets the facility scope with `deriveFacilityScopeKind`.
4. **Redux:** dispatches `loginRedux(...)`.
5. **localStorage:** writes these keys:
   - `authToken` (the bare token, with no scheme)
   - `tokenType` (default `Bearer`)
   - the refresh token (via `persistRefreshToken`)
   - `pUserId`
   - `employeeId`
   - `userName`
6. **Navigation:** goes to `landingPathForRole(role)`.

Logout must always go through `performLogout()` in [sessionTeardown.ts](../src/api/sessionTeardown.ts).

---

## 4. Token refresh: `POST /refresh`

The code is in [tokenManager.ts](../src/api/tokenManager.ts).

**Request:** a bare `fetch`, not axios, so a failing refresh can't loop back into the interceptors.

```ts
// headers: Content-Type: application/json, Accept-Language: ARABIC | AMERICAN
{ refreshToken: string }
```

**Response.** The code accepts the token in several shapes:

- It looks in `data.token`, then `token`, then `data`, then the root object.
- It reads `accessToken` or `access_token`.
- If a new `refreshToken` or `refresh_token` comes back, it replaces the stored one.
- If `expiresIn` (or `expires_in`) is missing, the expiry is taken from the JWT `exp` claim.

**Behaviour:**

- Only one refresh runs at a time. Concurrent 401s all wait on the same refresh.
- A request is refreshed before it is sent if the stored token expires within 5 minutes, except during a 30-second cooldown after a successful refresh.
- On a 401, the request is retried once with the new token. A second 401 calls `performLogout()`.
- If the refresh itself fails, it calls `performLogout()`.

---

## 5. Forgot password

The types are in [forgotPasswordFlowInterface.ts](../src/types/auth/forgotPasswordFlowInterface.ts) and the API calls in [forgotPasswordFlowService.ts](../src/services/authServices/forgotPasswordFlowService.ts). Each service function unwraps the envelope and returns the inner `data`.

### Step 1: request the OTP, `POST /forget`

The code is in [useRequestPasswordResetOtp.ts](../src/hooks/queryHooks/auth/useRequestPasswordResetOtp.ts) and [ForgetPassword.tsx](../src/components/auth/ForgetPassword.tsx).

```ts
// RequestPasswordResetOtpPayload
{ username: string; nationalId: string }

// RequestPasswordResetOtpData
{
  message?: string;
  otpDeliveryMethod?: string; // e.g. "SMS" | "EMAIL"
  employeePhone?: string;     // masked
  forgetPassResponse?: { status?: boolean; message?: string }; // resend path only
}
```

- When the form mounts, it clears any leftover `passwordResetToken`.
- On success it navigates to `/otp-verification` with `{ username, nationalId, otpDeliveryMethod, employeePhone }`.
- The endpoint has no failure flag. A failure comes back as an HTTP error.

### Resend: the same `POST /forget` call

The code is in [useResendPasswordResetOtp.ts](../src/hooks/queryHooks/auth/useResendPasswordResetOtp.ts). It sends the same payload as step 1.

The two responses are shaped differently:

- The first send returns `message` at the top level.
- The resend nests it under `forgetPassResponse.message`.

The message is read as `data.message ?? data.forgetPassResponse?.message`. Only an explicit `forgetPassResponse.status === false` counts as a failure.

### Step 2: verify the OTP, `POST /verify-otp/forget-password`

The code is in [useVerifyPasswordResetOtp.ts](../src/hooks/queryHooks/auth/useVerifyPasswordResetOtp.ts) and [OTPVerificationForm.tsx](../src/components/auth/OTPVerificationForm.tsx).

```ts
// VerifyPasswordResetOtpPayload — no device metadata
{ username: string; otp: string } // otp is a STRING here

// VerifyPasswordResetOtpData
{
  message?: string;
  status?: boolean;
  token?: { accessToken: string; tokenType: string };
}
```

- The OTP is 4 digits. Arabic and Persian digits are converted to Western digits as the user types ([otpNumerals.ts](../src/utils/otpNumerals.ts)).
- If no `token.accessToken` comes back, the step fails.
- Otherwise the code stores `` `${tokenType} ${accessToken}` `` in `localStorage.passwordResetToken` ([passwordResetToken.ts](../src/services/authServices/passwordResetToken.ts)).
- It then navigates to `/create-new-password` with `{ username, otp }`.

### Step 3a: fetch password rules, `GET selfservice/password/policies`

The code is in [useGetPasswordResetPolicies.ts](../src/hooks/queryHooks/auth/useGetPasswordResetPolicies.ts).

- The request is sent with `Authorization: <passwordResetToken>`, passed through as stored.
- The query key is `["password_policies", "password-reset"]`, with `retry: false` and `gcTime: 0`.
- Submit must stay disabled until the rules have loaded (`isLoaded`). An empty rule list would otherwise let any password pass.

```ts
interface PasswordRule {
  displayOrder: number;
  code: string;
  meaning: string;
  regexp: string | null;
}
```

The rules are checked in [passwordPolicy.ts](../src/utils/passwordPolicy.ts):

| Code | How it is checked |
|---|---|
| `DU_OLD_PWD` | Dropped in this flow, because there is no old password |
| `INVALID_LENGTH` | At least 8 characters (hardcoded; the regex is ignored) |
| `CONT_USER_NAME` | Must not contain the username, case-insensitive. Passes if the username is unknown |
| `CONT_SEQ` (no regex) | Rejects 3 or more identical characters in a row |
| Other, no regex | Passes |
| Other, with regex | `new RegExp(regexp).test(password)`. A malformed regex counts as failed |

### Step 3b: reset, `POST /selfservice/password/reset`

The code is in [useResetPassword.tsx](../src/hooks/queryHooks/auth/useResetPassword.tsx) and [SetNewPasswordForm.tsx](../src/components/auth/SetNewPasswordForm.tsx).

```ts
// SubmitPasswordResetPayload — no username; identity comes from the token
{ otp: number; newPassword1: string; newPassword2: string } // otp = Number(otp)

// SubmitPasswordResetData
{ status?: boolean; message?: string }
```

- The request is sent with `Authorization: <passwordResetToken>`.
- The backend answers HTTP 200 even when the reset fails, so the code only treats `status === true` as success.
- On success it navigates to `/success-password` (with `replace`). That screen clears `passwordResetToken` when it mounts.

---

## 6. Expired or changed password: `POST /selfservice/password/change`

The code is in [useChangePassword.tsx](../src/hooks/queryHooks/auth/useChangePassword.tsx), [changePasswordService.ts](../src/services/authServices/changePasswordService.ts) and [PasswordExpired.tsx](../src/pages/PasswordExpired.tsx).

```ts
// request
{ userName: string; oldPassword: string; newPassword1: string; newPassword2: string }

// response: ResponseType<resetPasswordRessponse>
{ status: boolean; message: string }
```

- The request is authorized by the normal session token. In the expired-password case, that is the token from the 402 response, set as the default header.
- The rules come from `useGetPasswordPolicies`, which calls `GET selfservice/password/policies` with the session token (query key `["passowrd_policies"]`).
- [changePasswordInterface.ts](../src/types/auth/changePasswordInterface.ts) also contains a `ChangePasswordDataResponse` type that nothing uses.

---

## How axios treats auth requests

The rules live in [authFlow.ts](../src/api/authFlow.ts), [tokenManager.ts](../src/api/tokenManager.ts) and [api.ts](../src/api/api.ts).

A request counts as an auth request if its URL contains any of these markers:

```
login, verify-otp, resend-otp, forget, refresh-token, selfservice/password/reset
```

A request with the header `Authorization: unauthorized` also counts.

For auth requests:

- the saved session token is not attached;
- the check that refreshes the token before sending is skipped;
- a 401 is treated as a real credential failure, so there is no logout and no refresh;
- the "redirected to `/login` or ADFS means the session expired" check is skipped.

`selfservice/password/change` and `selfservice/password/policies` are deliberately not on this list, because they use a session token or a token the caller supplies.

Every request also sends `Accept-Language: ARABIC | AMERICAN`, based on `localStorage.i18nextLng`.

---

## Endpoint summary

| Purpose | Method and path | Auth |
|---|---|---|
| Login | `POST /Login` | none |
| Login OTP verify | `POST /verify-otp` | none |
| Login OTP resend | `POST /Login` (re-call) | none |
| Refresh token | `POST /refresh` | refresh token in body |
| Forgot: request OTP / resend | `POST /forget` | none |
| Forgot: verify OTP | `POST /verify-otp/forget-password` | none |
| Password rules | `GET selfservice/password/policies` | reset token or session token |
| Forgot: reset | `POST /selfservice/password/reset` | reset token |
| Change password | `POST /selfservice/password/change` | session token (or the 402 token) |
| Validate OTP (not used) | `POST /selfservice/password/validate` | — |

## localStorage keys

| Key | Written by | Cleared by |
|---|---|---|
| `authToken`, `tokenType` | session setup, refresh | `performLogout` |
| refresh token key | session setup, refresh | `performLogout` |
| `pUserId`, `employeeId`, `userName` | session setup, login service | `performLogout` |
| `passwordResetToken` | forgot step 2 | success screen, forgot step 1 when it mounts |

---

## Known issues and things to check

- **Refresh endpoint name:** the code calls `/refresh`, but the auth-request list contains `refresh-token`. Refresh still works because it uses a bare `fetch` that never goes through axios.
- **Password in router state:** the login OTP screen keeps the plain password in `location.state` so it can resend the OTP by calling `/Login` again.
- **OTP type differs between steps:** it is a string in step 2 and a number in step 3b. `Number(otp)` drops leading zeros, so an OTP such as `0123` is sent as `123`. Check whether the backend expects that.
- **`appVersion`** is sent only on `/verify-otp`.
- **Unused endpoint:** `/selfservice/password/validate` (`VALIDATE_OTP`) is defined but nothing calls it.
