/**
 * Thin HTTP client for the FieldOps API. This is the single integration
 * seam — feature services call through here. Base URL comes from
 * NEXT_PUBLIC_API_URL (defaults to the local NestJS dev server on :3001).
 */
import { useAuthStore } from '@/store/auth-store';

const BASE_URL =
    process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

type RequestOptions = {
    body?: unknown;
    token?: string;
    signal?: AbortSignal;
    /** Set false to skip auto-attaching the stored access token. */
    auth?: boolean;
};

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
