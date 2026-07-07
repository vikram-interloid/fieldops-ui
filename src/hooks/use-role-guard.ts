'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';

import { rolesForRoute } from '@/config/navigation';
import { defaultRouteForRole } from '@/features/auth/roles';
import { useAuthStore } from '@/store/auth-store';

/**
 * Enforces role-based access for every route with an access rule (sidebar
 * items + extra routes like /playground). If the current role can't access
 * the matched route, it redirects to that role's home page.
 */
export function useRoleGuard() {
    const pathname = usePathname();
    const router = useRouter();
    const role = useAuthStore((s) => s.role);

    useEffect(() => {
        const allowed = rolesForRoute(pathname);
        if (allowed && !allowed.includes(role)) {
            router.replace(defaultRouteForRole(role));
        }
    }, [pathname, role, router]);
}
