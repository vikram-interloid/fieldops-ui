import {
    Boxes,
    Building2,
    ClipboardList,
    FileBarChart,
    Inbox,
    LayoutDashboard,
    LifeBuoy,
    MapPin,
    MapPinned,
    Network,
    Package,
    Settings,
    Truck,
    Users,
    Wrench,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import type { Role } from "@/features/auth/roles";

export type NavItem = {
    label: string;
    href: string;
    icon: LucideIcon;
    roles: Role[];
};

// Access is role-scoped:
// - admin / manager: full access to everything.
// - dispatcher: dispatch-focused (dashboard, cases, work orders, dispatch,
//   technicians, operators) — no customer/org admin, analytics or settings.
// - technician: their jobs plus the operational data they need (assets, parts,
//   locations & delivery) — no customer or organization info.
// - customer: only their own information (dashboard, cases, sites, assets).
export const navigation: NavItem[] = [
    {
        label: 'Dashboard',
        href: '/dashboard',
        icon: LayoutDashboard,
        roles: ['admin', 'manager', 'dispatcher', 'customer'],
    },
    {
        label: 'My Jobs',
        href: '/my-jobs',
        icon: Wrench,
        roles: ['technician'],
    },
    {
        label: 'My Cases',
        href: '/my-cases',
        icon: LifeBuoy,
        roles: ['customer'],
    },
    {
        label: 'My Sites',
        href: '/my-sites',
        icon: MapPin,
        roles: ['customer'],
    },
    {
        label: 'My Assets',
        href: '/my-assets',
        icon: Boxes,
        roles: ['customer'],
    },
    {
        label: 'Cases',
        href: '/cases',
        icon: Inbox,
        roles: ['admin', 'manager', 'dispatcher'],
    },
    {
        label: 'Work Orders',
        href: '/work-orders',
        icon: ClipboardList,
        roles: ['admin', 'manager', 'dispatcher'],
    },
    {
        label: 'Customers',
        href: '/customers',
        icon: Building2,
        roles: ['admin', 'manager'],
    },
    {
        label: 'Dispatch',
        href: '/dispatch',
        icon: Truck,
        roles: ['admin', 'manager', 'dispatcher'],
    },
    {
        label: 'Technicians',
        href: '/technicians',
        icon: Users,
        roles: ['admin', 'manager', 'dispatcher'],
    },
    {
        label: 'Operators',
        href: '/operators',
        icon: Network,
        roles: ['admin', 'manager', 'dispatcher'],
    },
    {
        label: 'Assets',
        href: '/assets',
        icon: Boxes,
        roles: ['admin', 'manager', 'technician'],
    },
    {
        label: 'Inventory',
        href: '/inventory',
        icon: Package,
        roles: ['admin', 'manager', 'technician'],
    },
    {
        label: 'Locations & Delivery',
        href: '/locations',
        icon: MapPinned,
        roles: ['admin', 'manager', 'technician'],
    },
    {
        label: 'Reports',
        href: '/reports',
        icon: FileBarChart,
        roles: ['admin', 'manager'],
    },
    {
        label: 'Settings',
        href: '/settings',
        icon: Settings,
        roles: ['admin', 'manager'],
    },
];

export function navItemsForRole(
    role: Role,
    orgType?: 'operator' | 'customer',
): NavItem[] {
    return navigation.filter((item) => {
        if (!item.roles.includes(role)) return false;
        // An operator organization IS a service provider — the Operators
        // directory (other providers) isn't relevant to them.
        if (orgType === 'operator' && item.href === '/operators') return false;
        return true;
    });
}

const ALL_ROLES: Role[] = [
    'admin',
    'manager',
    'dispatcher',
    'technician',
    'customer',
];

/** Access rules for routes that exist but aren't sidebar items. */
const extraRouteAccess: Record<string, Role[]> = {
    '/notifications': ALL_ROLES,
    '/playground': ['admin'], // dev/demo sandbox
};

/**
 * Roles allowed to visit a pathname. Routes covered neither by the nav nor by
 * `extraRouteAccess` return null (unrestricted), so new pages fail open for
 * authenticated users rather than 404-ing behind the guard.
 */
export function rolesForRoute(pathname: string): Role[] | null {
    const matches = (href: string) =>
        pathname === href || pathname.startsWith(`${href}/`);

    const nav = navigation.find((item) => matches(item.href));
    if (nav) return nav.roles;

    const extra = Object.entries(extraRouteAccess).find(([href]) =>
        matches(href),
    );
    return extra ? extra[1] : null;
}
