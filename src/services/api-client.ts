/**
 * Thin HTTP client for the FieldOps API. This is the single integration
 * seam — feature services call through here. Base URL comes from
 * NEXT_PUBLIC_API_URL (defaults to the local NestJS dev server on :3001).
 */
import { useAuthStore } from '@/store/auth-store';

/**
 * API base URL resolution order:
 *   1. Runtime `window.__ENV__.API_URL` — injected by `/env.js`, a static file
 *      in S3 you can edit AFTER deploy (no rebuild) to point at the backend.
 *   2. Build-time `NEXT_PUBLIC_API_URL` — inlined by `next build`.
 *   3. Local dev fallback.
 * Resolved on load; editing env.js in S3 + a page reload applies the new value
 * with no rebuild.
 */
declare global {
    interface Window {
        __ENV__?: { API_URL?: string };
    }
}

function resolveBaseUrl(): string {
    let url: string | undefined;
    if (typeof window !== 'undefined') {
        const runtime = window.__ENV__?.API_URL;
        if (runtime && !runtime.startsWith('__')) url = runtime;
    }
    url ??= process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
    // Trim trailing slashes so `${BASE_URL}${path}` never yields `//`.
    return url.replace(/\/+$/, '');
}

const BASE_URL = resolveBaseUrl();

type RequestOptions = {
    body?: unknown;
    token?: string;
    signal?: AbortSignal;
    /** Set false to skip auto-attaching the stored access token. */
    auth?: boolean;
    /** Internal: marks a request that already retried after a token refresh. */
    _retried?: boolean;
};

/**
 * A single in-flight refresh shared by all callers, so a burst of parallel
 * 401s triggers only one `/auth/refresh` round-trip.
 */
let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
    const refreshToken = useAuthStore.getState().refreshToken;
    if (!refreshToken) return null;

    refreshPromise ??= (async () => {
        try {
            const res = await fetch(`${BASE_URL}/auth/refresh`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refreshToken }),
            });
            if (!res.ok) return null;
            const data = (await res.json()) as {
                accessToken: string;
                refreshToken: string;
            };
            // Update tokens only — keep the existing user/role/persona.
            useAuthStore
                .getState()
                .setTokens(data.accessToken, data.refreshToken);
            return data.accessToken;
        } catch {
            return null;
        } finally {
            refreshPromise = null;
        }
    })();

    return refreshPromise;
}

/** Session is unrecoverable: clear it and send the user to the login screen. */
function handleSessionExpired() {
    useAuthStore.getState().logout();
    if (
        typeof window !== 'undefined' &&
        !window.location.pathname.startsWith('/login')
    ) {
        // Preserve where they were so login can bounce them back.
        const from = encodeURIComponent(
            window.location.pathname + window.location.search,
        );
        window.location.href = `/login?from=${from}`;
    }
}

/**
 * Reads the access token (works outside React). Prefers the in-memory Zustand
 * state — it's set synchronously by `login()` — and only falls back to
 * localStorage (e.g. before the store has rehydrated on a fresh page load).
 * Reading localStorage first would race the persist write right after login,
 * sending the initial post-login requests without a token → 401 → empty stores.
 */
function getStoredToken(): string | undefined {
    const inMemory = useAuthStore.getState().accessToken;
    if (inMemory) return inMemory;
    if (typeof window === 'undefined') return undefined;
    try {
        const raw = window.localStorage.getItem('fieldops-auth');
        if (!raw) return undefined;
        return JSON.parse(raw)?.state?.accessToken ?? undefined;
    } catch {
        return undefined;
    }
}

async function request<T>(
    method: string,
    path: string,
    options: RequestOptions = {},
): Promise<T> {
    const token =
        options.token ??
        (options.auth === false ? undefined : getStoredToken());

    const res = await fetch(`${BASE_URL}${path}`, {
        method,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: options.body ? JSON.stringify(options.body) : undefined,
        signal: options.signal,
    });

    // An expired/invalid access token on an authenticated request: try one
    // silent refresh + retry, then give up and route to login.
    const isAuthedRequest = options.auth !== false && !path.startsWith('/auth/');
    if (res.status === 401 && isAuthedRequest && !options._retried) {
        const newToken = await refreshAccessToken();
        if (newToken) {
            return request<T>(method, path, {
                ...options,
                token: newToken,
                _retried: true,
            });
        }
        handleSessionExpired();
        throw new Error('Your session has expired. Please sign in again.');
    }

    if (!res.ok) {
        let message = `Request failed (${res.status})`;
        try {
            const data = await res.json();
            const raw = data?.message ?? message;
            message = Array.isArray(raw) ? raw.join(', ') : raw;
        } catch {
            // ignore non-JSON error bodies
        }
        throw new Error(message);
    }

    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
}

export const apiClient = {
    get: <T>(path: string, options?: RequestOptions) =>
        request<T>('GET', path, options),
    post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
        request<T>('POST', path, { ...options, body }),
    put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
        request<T>('PUT', path, { ...options, body }),
    patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
        request<T>('PATCH', path, { ...options, body }),
    delete: <T>(path: string, options?: RequestOptions) =>
        request<T>('DELETE', path, options),
};
