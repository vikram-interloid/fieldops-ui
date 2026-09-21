import type { AuthUser } from '@/store/auth-store';

import { apiClient } from './api-client';

/** Fields the current user may edit on their own profile (PATCH /users/profile). */
export type ProfileUpdate = {
    firstName?: string;
    lastName?: string;
    phone?: string;
    /** Data URL or remote image URL. `null` clears the stored photo. */
    avatarUrl?: string | null;
    avatarKey?: string | null;
};

type ProfileApi = {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string | null;
    avatarUrl?: string | null;
    isActive: boolean;
};

/** Map the API profile row onto the partial the auth store understands. */
function toAuthUser(p: ProfileApi): Partial<AuthUser> {
    return {
        firstName: p.firstName,
        lastName: p.lastName,
        email: p.email,
        phone: p.phone ?? undefined,
        avatarUrl: p.avatarUrl ?? undefined,
    };
}

export const profileService = {
    /** Persist profile changes for the signed-in user and return the fresh row. */
    async update(input: ProfileUpdate): Promise<Partial<AuthUser>> {
        const data = await apiClient.patch<ProfileApi>(
            '/users/profile',
            input,
        );
        return toAuthUser(data);
    },
};
