# React API Layer Implementation Specification

## 1. Objective & Architecture Overview

Implement a production-grade, decoupled API layer for a React + TypeScript application using **Axios**, **TanStack Query**, and **React Router**.

### Architectural Layers
1. **Configuration (`src/config/env.ts`)**: Parses and validates environment variables, including the API base URL and request timeout.
2. **Transport & Auth Core (`src/api/`)**: Exports a configured `apiClient` singleton, an unintercepted `refreshClient`, an in-memory `tokenStore`, normalized error handling, and concurrency-safe token refresh interceptors.
3. **Domain Services (`src/api/services/`)**: Pure TypeScript modules that call `apiClient`, accept an optional `AbortSignal`, and return typed response payloads.
4. **Server State & UI Integration (`src/hooks/`, `src/context/`)**: TanStack Query hooks that forward `AbortSignal` automatically, plus an `AuthProvider` that reacts to `auth:logout` events, clears cached server state, and redirects cleanly.

---

## 2. Prerequisites & Dependencies

Ensure the following packages are installed:

```bash
npm install axios @tanstack/react-query react-router-dom
```

> **Framework Note:** This spec assumes **Vite** (`import.meta.env.VITE_*`). If the project uses Next.js or CRA, adapt environment variable prefixes (`NEXT_PUBLIC_*` / `REACT_APP_*`) inside `src/config/env.ts` only—do not scatter raw `env` reads across the codebase.

---

## 3. Target Folder Structure

```text
.env.example
src/
├── vite-env.d.ts
├── config/
│   └── env.ts
├── api/
│   ├── client.ts
│   ├── errors.ts
│   ├── queryClient.ts
│   ├── tokenStore.ts
│   └── services/
│       ├── auth.service.ts
│       └── users.service.ts
├── context/
│   └── AuthContext.tsx
├── hooks/
│   └── useUserSearch.ts
└── App.tsx
```

---

## 4. Environment Configuration (Including Timeout)

### `.env.example`

```dotenv
VITE_API_BASE_URL=https://api.example.com/v1
VITE_API_TIMEOUT_MS=15000
```

### `src/vite-env.d.ts`

```ts
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
  readonly VITE_API_TIMEOUT_MS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
```

### `src/config/env.ts`
Parse the timeout defensively so missing, empty, or invalid values safely fall back to `15000` ms instead of passing `NaN` or `0` to Axios.

```ts
const DEFAULT_API_TIMEOUT_MS = 15_000;

function parsePositiveInt(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function requireEnv(value: string | undefined, name: string): string {
  if (!value || !value.trim()) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value.trim();
}

export const env = {
  apiBaseUrl: requireEnv(import.meta.env.VITE_API_BASE_URL, 'VITE_API_BASE_URL'),
  apiTimeoutMs: parsePositiveInt(
    import.meta.env.VITE_API_TIMEOUT_MS,
    DEFAULT_API_TIMEOUT_MS
  ),
} as const;
```

---

## 5. Error Normalization & Cancellation Detection

### `src/api/errors.ts`
Convert all Axios/network errors into a single predictable `ApiError` shape at the API boundary so UI components never inspect raw `error.response?.data` structures.

```ts
import axios, { AxiosError } from 'axios';

export interface ApiErrorPayload {
  message?: string;
  code?: string;
  errors?: Record<string, string[]>;
}

export class ApiError extends Error {
  public readonly status: number | null;
  public readonly code: string;
  public readonly fieldErrors?: Record<string, string[]>;
  public readonly isNetworkError: boolean;
  public readonly isTimeout: boolean;

  constructor(params: {
    message: string;
    status: number | null;
    code: string;
    fieldErrors?: Record<string, string[]>;
    isNetworkError?: boolean;
    isTimeout?: boolean;
  }) {
    super(params.message);
    this.name = 'ApiError';
    this.status = params.status;
    this.code = params.code;
    this.fieldErrors = params.fieldErrors;
    this.isNetworkError = params.isNetworkError ?? false;
    this.isTimeout = params.isTimeout ?? false;
  }
}

export function isRequestCanceled(error: unknown): boolean {
  if (axios.isCancel(error)) return true;
  if (error instanceof DOMException && error.name === 'AbortError') return true;
  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: string }).code === 'ERR_CANCELED'
  ) {
    return true;
  }
  return false;
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (axios.isAxiosError<ApiErrorPayload>(error)) {
    const axiosError = error as AxiosError<ApiErrorPayload>;
    const status = axiosError.response?.status ?? null;
    const payload = axiosError.response?.data;

    if (axiosError.code === 'ECONNABORTED' || axiosError.code === 'ETIMEDOUT') {
      return new ApiError({
        message: 'The request timed out. Please try again.',
        status: null,
        code: 'TIMEOUT',
        isTimeout: true,
      });
    }

    if (!axiosError.response) {
      return new ApiError({
        message: 'Network error. Please check your internet connection.',
        status: null,
        code: 'NETWORK_ERROR',
        isNetworkError: true,
      });
    }

    return new ApiError({
      message: payload?.message || axiosError.message || 'An unexpected error occurred.',
      status,
      code: payload?.code || `HTTP_${status}`,
      fieldErrors: payload?.errors,
    });
  }

  return new ApiError({
    message: error instanceof Error ? error.message : 'An unexpected error occurred.',
    status: null,
    code: 'UNKNOWN_ERROR',
  });
}
```

---

## 6. Decoupled Token Store & Auth Event Bus

### `src/api/tokenStore.ts`
- Store the short-lived **access token in memory only** (never `localStorage`) to reduce XSS exposure.
- Keep the **refresh token in an `HttpOnly`, `Secure`, `SameSite` cookie** managed by the backend.
- Use a typed custom window event (`auth:logout`) so `client.ts` never imports React Router or hardcodes `window.location.href`.

```ts
export const AUTH_LOGOUT_EVENT = 'auth:logout';

let accessToken: string | null = null;

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function clearAuthSession(): void {
  accessToken = null;
}

export function dispatchAuthLogout(): void {
  clearAuthSession();
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUTH_LOGOUT_EVENT));
  }
}

export function subscribeAuthLogout(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(AUTH_LOGOUT_EVENT, listener);
  return () => window.removeEventListener(AUTH_LOGOUT_EVENT, listener);
}
```

---

## 7. API Client, Interceptors & Single-Flight Refresh

### `src/api/client.ts`

#### Key Requirements
1. Export a single configured `apiClient` using `env.apiBaseUrl` and `env.apiTimeoutMs`.
2. Maintain a separate, unintercepted `refreshClient` strictly for `/auth/refresh` to prevent infinite `401` interceptor loops.
3. Export a single-flight `refreshAccessToken()` helper backed by a shared `refreshPromise`:
   - Prevents parallel `401` responses from triggering multiple simultaneous `/auth/refresh` calls (critical when refresh token rotation is enabled).
   - Also prevents React Strict Mode double-mount initialization from firing duplicate refresh requests on app boot.
4. Exclude public auth mutations (`/auth/login`, `/auth/register`, `/auth/refresh`, `/auth/logout`) from `401` retry handling while still allowing authenticated auth endpoints like `/auth/me` to refresh cleanly.
5. Pass canceled requests (`ERR_CANCELED`) straight through without logging, retrying, or normalizing into user-facing errors.

```ts
import axios, { AxiosError, AxiosHeaders, InternalAxiosRequestConfig } from 'axios';
import { env } from '@/config/env';
import { isRequestCanceled, normalizeApiError } from './errors';
import {
  dispatchAuthLogout,
  getAccessToken,
  setAccessToken,
} from './tokenStore';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const AUTH_NO_RETRY_PATHS = [
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
  '/auth/logout',
];

function isExcludedFromRefresh(url?: string): boolean {
  if (!url) return false;
  return AUTH_NO_RETRY_PATHS.some((path) => url.includes(path));
}

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: env.apiTimeoutMs,
  withCredentials: true, // Sends HttpOnly refresh cookie automatically
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Separate bare client with NO response interceptors to prevent refresh loops
const refreshClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: env.apiTimeoutMs,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Single-flight promise guarantees only ONE refresh request is in flight at a time
let refreshPromise: Promise<string> | null = null;

export function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .post<{ accessToken: string }>('/auth/refresh')
      .then(({ data }) => {
        if (!data?.accessToken) {
          throw new Error('Refresh endpoint did not return an accessToken');
        }
        setAccessToken(data.accessToken);
        return data.accessToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

// Request Interceptor: attach current in-memory access token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getAccessToken();
    if (token) {
      const headers = AxiosHeaders.from(config.headers);
      headers.set('Authorization', `Bearer ${token}`);
      config.headers = headers;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: handle cancellations, 401 refresh + retry, and error normalization
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    // 1. Immediately pass through intentional cancellations
    if (isRequestCanceled(error)) {
      return Promise.reject(error);
    }

    const originalRequest = error.config as RetryableRequestConfig | undefined;

    // 2. Attempt single-flight token refresh on eligible 401 responses
    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isExcludedFromRefresh(originalRequest.url)
    ) {
      originalRequest._retry = true;

      try {
        const newAccessToken = await refreshAccessToken();
        const headers = AxiosHeaders.from(originalRequest.headers);
        headers.set('Authorization', `Bearer ${newAccessToken}`);
        originalRequest.headers = headers;

        return apiClient(originalRequest);
      } catch (refreshError) {
        dispatchAuthLogout();
        return Promise.reject(normalizeApiError(refreshError));
      }
    }

    // 3. Normalize all other errors into ApiError
    return Promise.reject(normalizeApiError(error));
  }
);
```

---

## 8. TanStack Query Client Configuration

### `src/api/queryClient.ts`
Configure smart retries so client errors (`4xx`) and intentionally canceled requests are never retried, while transient network/server errors (`5xx`) can retry cleanly.

```ts
import { QueryClient } from '@tanstack/react-query';
import { ApiError, isRequestCanceled } from './errors';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000, // 1 minute
      gcTime: 5 * 60_000, // 5 minutes
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        if (isRequestCanceled(error)) return false;

        if (error instanceof ApiError) {
          // Do not retry 4xx client errors (401 is handled by Axios interceptor)
          if (error.status !== null && error.status >= 400 && error.status < 500) {
            return false;
          }
        }

        return failureCount < 2;
      },
    },
    mutations: {
      retry: false,
    },
  },
});
```

---

## 9. Domain Services (`AbortSignal`-First Pattern)

Every service function **must** accept an optional `signal?: AbortSignal` parameter and pass it to `apiClient`. Never store a global `AbortController` inside `client.ts` or inside a service module.

### `src/api/services/auth.service.ts`

```ts
import { apiClient, refreshAccessToken } from '../client';
import { clearAuthSession, setAccessToken } from '../tokenStore';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  user: AuthUser;
}

export const authService = {
  login: async (
    credentials: LoginCredentials,
    signal?: AbortSignal
  ): Promise<AuthUser> => {
    const { data } = await apiClient.post<LoginResponse>('/auth/login', credentials, {
      signal,
    });
    setAccessToken(data.accessToken);
    return data.user;
  },

  logout: async (): Promise<void> => {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      clearAuthSession();
    }
  },

  getCurrentUser: async (signal?: AbortSignal): Promise<AuthUser> => {
    const { data } = await apiClient.get<AuthUser>('/auth/me', { signal });
    return data;
  },

  restoreSession: async (signal?: AbortSignal): Promise<AuthUser> => {
    await refreshAccessToken();
    return authService.getCurrentUser(signal);
  },
};
```

### `src/api/services/users.service.ts`

```ts
import { apiClient } from '../client';

export interface User {
  id: string;
  name: string;
  email: string;
}

export const usersService = {
  search: async (query: string, signal?: AbortSignal): Promise<User[]> => {
    const { data } = await apiClient.get<User[]>('/users', {
      params: { q: query },
      signal,
    });
    return data;
  },

  getById: async (id: string, signal?: AbortSignal): Promise<User> => {
    const { data } = await apiClient.get<User>(`/users/${id}`, { signal });
    return data;
  },
};
```

---

## 10. `AbortController` Integration Patterns

### Pattern A: TanStack Query Hook (Default for Data Fetching)
### `src/hooks/useUserSearch.ts`

TanStack Query provides an `AbortSignal` to `queryFn` and automatically cancels outdated or unmounted requests.

```ts
import { useQuery } from '@tanstack/react-query';
import { usersService } from '@/api/services/users.service';

export function useUserSearch(query: string) {
  const trimmed = query.trim();

  return useQuery({
    queryKey: ['users', 'search', trimmed],
    queryFn: ({ signal }) => usersService.search(trimmed, signal),
    enabled: trimmed.length >= 2,
  });
}
```

### Pattern B: Imperative / Manual `AbortController` (Event Handlers & Custom Effects)
When a request is triggered outside TanStack Query (e.g., manual export button, cancellable upload, or custom effect):
- Store the active `AbortController` in a `useRef` (never `useState`).
- Abort the previous controller before creating a new one.
- Abort on component unmount.
- Ignore canceled errors using `isRequestCanceled(err)` so the UI never displays false error toasts.

```tsx
import { useEffect, useRef, useState } from 'react';
import { isRequestCanceled, normalizeApiError } from '@/api/errors';
import { usersService, type User } from '@/api/services/users.service';

export function useImperativeUserSearch() {
  const controllerRef = useRef<AbortController | null>(null);
  const [results, setResults] = useState<User[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const search = async (query: string) => {
    // Cancel any previous in-flight request
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setIsLoading(true);
    setError(null);

    try {
      const data = await usersService.search(query, controller.signal);
      setResults(data);
    } catch (err) {
      if (isRequestCanceled(err)) return;
      setError(normalizeApiError(err).message);
    } finally {
      if (controllerRef.current === controller) {
        setIsLoading(false);
      }
    }
  };

  useEffect(() => {
    return () => controllerRef.current?.abort();
  }, []);

  return { search, results, error, isLoading };
}
```

---

## 11. Wiring `auth:logout` with `AuthContext`, React Router & TanStack Query

### `src/context/AuthContext.tsx`

Responsibilities:
1. Restore an existing cookie-backed session on initial app boot (`restoreSession`).
2. Subscribe to `auth:logout` events dispatched by `apiClient` when a refresh token expires or fails.
3. On logout (manual or forced): clear in-memory token, reset user state, cancel & clear the entire TanStack Query cache (`queryClient.cancelQueries()` + `queryClient.clear()`), and redirect to `/login` using React Router's `useNavigate` while preserving `location` state.

```tsx
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  authService,
  type AuthUser,
  type LoginCredentials,
} from '@/api/services/auth.service';
import { isRequestCanceled } from '@/api/errors';
import { clearAuthSession, subscribeAuthLogout } from '@/api/tokenStore';

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();

  const clearClientStateAndRedirect = useCallback(async () => {
    clearAuthSession();
    setUser(null);
    await queryClient.cancelQueries();
    queryClient.clear();

    if (location.pathname !== '/login') {
      navigate('/login', {
        replace: true,
        state: { from: location },
      });
    }
  }, [location, navigate, queryClient]);

  // 1. Silent session restoration on page refresh (uses HttpOnly cookie)
  useEffect(() => {
    const controller = new AbortController();

    authService
      .restoreSession(controller.signal)
      .then((currentUser) => {
        setUser(currentUser);
      })
      .catch((error) => {
        if (isRequestCanceled(error)) return;
        clearAuthSession();
        setUser(null);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsInitializing(false);
        }
      });

    return () => controller.abort();
  }, []);

  // 2. React to forced logout events dispatched by the Axios response interceptor
  useEffect(() => {
    return subscribeAuthLogout(() => {
      void clearClientStateAndRedirect();
    });
  }, [clearClientStateAndRedirect]);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const loggedInUser = await authService.login(credentials);
    setUser(loggedInUser);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      await clearClientStateAndRedirect();
    }
  }, [clearClientStateAndRedirect]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isInitializing,
      login,
      logout,
    }),
    [user, isInitializing, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
```

### Provider Nesting Order (`src/App.tsx`)

`AuthProvider` **must** be rendered inside both `QueryClientProvider` and `BrowserRouter` so it has access to `useQueryClient`, `useNavigate`, and `useLocation`.

```tsx
import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { queryClient } from '@/api/queryClient';
import { AuthProvider } from '@/context/AuthContext';

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Define public and protected routes here */}
            <Route path="/login" element={<div>Login Page</div>} />
            <Route path="/" element={<div>Dashboard</div>} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
```

---

## 12. Strict Rules for Implementation Agents

### Do
- Read `VITE_API_BASE_URL` and `VITE_API_TIMEOUT_MS` exclusively through `src/config/env.ts`.
- Keep all HTTP calls inside `src/api/services/*.service.ts` modules.
- Accept `signal?: AbortSignal` in every service function and forward it to `apiClient`.
- Check `isRequestCanceled(error)` before logging errors or displaying toast notifications.
- Use `apiClient` for normal requests and `refreshClient` exclusively for `/auth/refresh`.

### Do NOT
- Do **not** import `axios` directly inside React components or custom hooks.
- Do **not** store access tokens or refresh tokens in `localStorage` or `sessionStorage`.
- Do **not** call `window.location.href = '/login'` inside `src/api/client.ts`.
- Do **not** create a global singleton `AbortController` inside `apiClient`.
- Do **not** exclude `/auth/me` from `401` token refresh handling.

---

## 13. Verification & Testing Checklist

After implementing the files above, verify the following scenarios:

1. **Environment Timeout Parsing**:
   - Setting `VITE_API_TIMEOUT_MS=5000` configures `apiClient.defaults.timeout === 5000`.
   - Omitting or setting `VITE_API_TIMEOUT_MS=invalid` safely falls back to `15000`.
2. **Parallel `401` Refresh Concurrency**:
   - Trigger 3–5 simultaneous protected requests with an expired access token.
   - Verify only **1** `POST /auth/refresh` request is sent over the network, and all original requests retry with the new `Authorization: Bearer <token>` header and resolve cleanly.
3. **Refresh Failure & Forced Logout**:
   - Expire or invalidate the refresh cookie, then trigger a protected request.
   - Verify `auth:logout` fires once, `tokenStore` clears, `queryClient.clear()` wipes cached user data, and React Router redirects to `/login` without an infinite loop.
4. **Excluded Auth Endpoints**:
   - Submit invalid credentials to `POST /auth/login` returning `401`.
   - Verify no `POST /auth/refresh` call is triggered and the normalized `ApiError` message reaches the form.
5. **`AbortController` Cancellation**:
   - Rapidly change search input or unmount a component mid-request.
   - Verify the network tab shows the previous request as `(canceled)` and no error banner or toast is rendered.
6. **Silent Reload Persistence**:
   - Reload the page while holding a valid `HttpOnly` refresh cookie.
   - Verify `AuthProvider` restores the session cleanly (including under React Strict Mode without triggering duplicate refresh calls).