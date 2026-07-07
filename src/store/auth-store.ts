import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { Role } from '@/features/auth/roles';

export type AuthUser = {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    organizationName?: string;
    /** For technician role: which technician profile this user maps to. */
    technicianName?: string;
    /** For customer role: which customer account this user belongs to. */
    customerName?: string;
    /** Organization kind — 'operator' (service company) or 'customer'. */
    orgType?: 'operator' | 'customer';
};

export type AuthSession = {
    user: AuthUser;
    accessToken: string;
    refreshToken: string;
    role?: Role;
};

type AuthState = {
    user: AuthUser | null;
    role: Role;
    accessToken: string | null;
    refreshToken: string | null;
    isAuthenticated: boolean;
    login: (session: AuthSession) => void;
    setRole: (role: Role) => void;
    updateUser: (partial: Partial<AuthUser>) => void;
    logout: () => void;
};

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            role: 'admin',
            accessToken: null,
            refreshToken: null,
            isAuthenticated: false,
            login: ({ user, accessToken, refreshToken, role }) =>
                set((state) => ({
                    user,
                    accessToken,
                    refreshToken,
                    isAuthenticated: true,
                    role: role ?? state.role,
                })),
            setRole: (role) => set({ role }),
            updateUser: (partial) =>
                set((state) => ({
                    user: state.user
                        ? { ...state.user, ...partial }
                        : {
                              firstName: '',
                              lastName: '',
                              email: '',
                              ...partial,
                          },
                })),
            logout: () =>
                set({
                    user: null,
                    accessToken: null,
                    refreshToken: null,
                    isAuthenticated: false,
                    role: 'admin',
                }),
        }),
        { name: 'fieldops-auth' },
    ),
);
