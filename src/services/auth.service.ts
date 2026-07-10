import { ROLES, type Role } from '@/features/auth/roles';
import type { LoginInput, RegisterInput } from '@/features/auth/schemas';
import type { AuthSession, AuthUser } from '@/store/auth-store';

import { apiClient } from './api-client';

/** Shape returned by the NestJS AuthController (AuthResponse). */
type AuthApiResponse = {
    accessToken: string;
    refreshToken: string;
    user: {
        id: number;
        firstName: string;
        lastName: string;
        email: string;
        roles?: string[];
        customerName?: string | null;
        technicianName?: string | null;
        orgType?: string | null;
        isOrgAdmin?: boolean | null;
    };
};

/** Maps a backend role name (e.g. "Technician") to the frontend Role. */
function toRole(roles?: string[]): Role | undefined {
    const first = roles?.[0]?.toLowerCase();
    return (ROLES as readonly string[]).includes(first ?? '')
        ? (first as Role)
        : undefined;
}

function toSession(res: AuthApiResponse): AuthSession {
    const user: AuthUser = {
        firstName: res.user.firstName,
        lastName: res.user.lastName,
        email: res.user.email,
        customerName: res.user.customerName ?? undefined,
        technicianName: res.user.technicianName ?? undefined,
        orgType:
            res.user.orgType === 'operator' ||
            res.user.orgType === 'customer' ||
            res.user.orgType === 'platform'
                ? res.user.orgType
                : undefined,
        isOrgAdmin: res.user.isOrgAdmin ?? undefined,
    };
    return {
        user,
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
        role: toRole(res.user.roles),
    };
}

export const authService = {
    async login(input: LoginInput): Promise<AuthSession> {
        const res = await apiClient.post<AuthApiResponse>(
            '/auth/login',
            { email: input.email, password: input.password },
            { auth: false },
        );
        return toSession(res);
    },

    async register(input: RegisterInput, otp: string): Promise<AuthSession> {
        const res = await apiClient.post<AuthApiResponse>(
            '/auth/register',
            {
                firstName: input.firstName,
                lastName: input.lastName,
                email: input.email,
                password: input.password,
                organizationName: input.organizationName,
                orgType: input.orgType,
                categories:
                    input.orgType === 'operator'
                        ? input.categories
                        : undefined,
                region:
                    input.orgType === 'operator' ? input.region : undefined,
                otp,
                address: input.address || undefined,
                city: input.city || undefined,
                latitude: input.latitude,
                longitude: input.longitude,
            },
            { auth: false },
        );
        return toSession(res);
    },

    /** Sends a 6-digit verification code to the email. Returns the code in dev
     *  (`devOtp`) while there's no live mail transport. */
    async sendOtp(
        email: string,
        purpose: 'register' | 'reset',
    ): Promise<{ devOtp?: string }> {
        return apiClient.post<{ devOtp?: string }>(
            '/auth/send-otp',
            { email, purpose },
            { auth: false },
        );
    },

    /** Validates a code without consuming it (used to gate wizard steps). */
    async verifyOtp(
        email: string,
        code: string,
        purpose: 'register' | 'reset',
    ): Promise<void> {
        await apiClient.post(
            '/auth/verify-otp',
            { email, code, purpose },
            { auth: false },
        );
    },

    /** Completes a password reset using the emailed OTP. */
    async resetPasswordWithOtp(
        email: string,
        code: string,
        password: string,
    ): Promise<void> {
        await apiClient.post(
            '/auth/reset-password-otp',
            { email, code, password },
            { auth: false },
        );
    },

    /** Requests a password-reset email. Returns a dev reset link when the API
     *  runs outside production (no live mail transport yet). */
    async forgotPassword(email: string): Promise<{ devResetLink?: string }> {
        return apiClient.post<{ devResetLink?: string }>(
            '/auth/forgot-password',
            { email },
            { auth: false },
        );
    },

    /** Completes a password reset with the emailed token. */
    async resetPassword(token: string, password: string): Promise<void> {
        await apiClient.post(
            '/auth/reset-password',
            { token, password },
            { auth: false },
        );
    },

    /** Best-effort server-side logout (revokes refresh token + bumps token version). */
    async logout(): Promise<void> {
        try {
            await apiClient.post('/auth/logout');
        } catch {
            // Ignore — local session is cleared regardless.
        }
    },
};
