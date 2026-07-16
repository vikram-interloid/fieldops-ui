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
    Send,
    Settings,
    ShieldCheck,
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
};

/**
 * The account kind drives which menu a user sees. It's derived from the org
 * type (not the role) because an operator-org owner and a platform admin share
 * the same `admin` role — only `orgType` tells them apart.
 */
export type Persona = 'platform' | 'customer' | 'operator';

export function resolvePersona(orgType?: string): Persona {
    if (orgType === 'customer') return 'customer';
    if (orgType === 'operator') return 'operator';
    // 'platform' and undefined (legacy / SSR skeleton) fall back to platform.
    return 'platform';
}

// ---- Nav item definitions (shared instances, referenced per menu) ----------
const DASHBOARD: NavItem = { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard };
const CUSTOMERS: NavItem = { label: 'Customers', href: '/customers', icon: Building2 };
const OPERATORS: NavItem = { label: 'Operators', href: '/operators', icon: Network };
const TECHNICIANS: NavItem = { label: 'Technicians', href: '/technicians', icon: Users };
const DISPATCH: NavItem = { label: 'Dispatch', href: '/dispatch', icon: Truck };
const CASES: NavItem = { label: 'Cases', href: '/cases', icon: Inbox };
const WORK_ORDERS: NavItem = { label: 'Work Orders', href: '/work-orders', icon: ClipboardList };
const ASSETS: NavItem = { label: 'Assets', href: '/assets', icon: Boxes };
const INVENTORY: NavItem = { label: 'Inventory', href: '/inventory', icon: Package };
const LOCATIONS: NavItem = { label: 'Locations', href: '/locations', icon: MapPinned };
const REPORTS: NavItem = { label: 'Reports', href: '/reports', icon: FileBarChart };
const VERIFICATIONS: NavItem = { label: 'Verifications', href: '/verifications', icon: ShieldCheck };
const SETTINGS: NavItem = { label: 'Settings', href: '/settings', icon: Settings };

// Platform technician (field worker) menu.
const MY_JOBS: NavItem = { label: 'My Jobs', href: '/my-jobs', icon: Wrench };

// Customer-persona items.
const MY_REQUESTS: NavItem = { label: 'My Requests', href: '/my-cases', icon: LifeBuoy };
const MY_SITES: NavItem = { label: 'Locations', href: '/my-sites', icon: MapPin };
const DELIVERY_LOCATIONS: NavItem = { label: 'Delivery Locations', href: '/delivery-locations', icon: Send };
const MY_ASSETS: NavItem = { label: 'Assets', href: '/my-assets', icon: Boxes };
const ORG_USERS: NavItem = { label: 'Users', href: '/users', icon: Users };
const AVAILABLE_OPERATORS: NavItem = { label: 'Available Operators', href: '/operators', icon: Network };

// Operator-persona items.
const OPERATOR_PARTS: NavItem = { label: 'Parts', href: '/inventory', icon: Package };
const AVAILABLE_CASES: NavItem = { label: 'Available Cases', href: '/available-cases', icon: Inbox };

// ---- Menus per persona -----------------------------------------------------

const PLATFORM_STAFF: NavItem[] = [
    DASHBOARD,
    CUSTOMERS,
    OPERATORS,
    TECHNICIANS,
    DISPATCH,
    CASES,
    WORK_ORDERS,
    ASSETS,
    VERIFICATIONS,
    REPORTS,
    SETTINGS,
];

const PLATFORM_DISPATCHER: NavItem[] = [
    DASHBOARD,
    CASES,
    WORK_ORDERS,
    DISPATCH,
    TECHNICIANS,
    OPERATORS,
    CUSTOMERS,
];

const PLATFORM_TECHNICIAN: NavItem[] = [MY_JOBS, ASSETS, INVENTORY, LOCATIONS];

const CUSTOMER_MENU: NavItem[] = [
    DASHBOARD,
    MY_REQUESTS,
    MY_SITES,
    DELIVERY_LOCATIONS,
    MY_ASSETS,
    ORG_USERS,
    AVAILABLE_OPERATORS,
    SETTINGS,
];

const OPERATOR_MENU: NavItem[] = [
    DASHBOARD,
    LOCATIONS,
    TECHNICIANS,
    OPERATOR_PARTS,
    AVAILABLE_CASES,
    SETTINGS,
];

/** The sidebar menu for a given role + persona. */
export function navItemsForRole(role: Role, orgType?: string): NavItem[] {
    const persona = resolvePersona(orgType);
    if (persona === 'customer') return CUSTOMER_MENU;
    if (persona === 'operator') return OPERATOR_MENU;
    // platform — gate by role
    if (role === 'technician') return PLATFORM_TECHNICIAN;
    if (role === 'dispatcher') return PLATFORM_DISPATCHER;
    return PLATFORM_STAFF; // admin / manager
}

// ---- Route access (guard) --------------------------------------------------

/** Routes reachable by a persona but not shown as their own sidebar item. */
const extraRoutesByPersona: Record<Persona, string[]> = {
    platform: ['/notifications', '/playground', '/my-jobs', '/inventory', '/locations'],
    customer: ['/notifications'],
    operator: ['/notifications'],
};

/** Every route governed by *some* persona menu (used to fail open on unknowns). */
const governedRoutes = new Set<string>([
    ...PLATFORM_STAFF,
    ...PLATFORM_DISPATCHER,
    ...PLATFORM_TECHNICIAN,
    ...CUSTOMER_MENU,
    ...OPERATOR_MENU,
].map((i) => i.href).concat(
    Object.values(extraRoutesByPersona).flat(),
));

/**
 * Deduped union of every nav item across personas — used for page-title lookup
 * in the top bar, independent of who's viewing. First label per href wins.
 */
export const navigation: NavItem[] = (() => {
    const all = [
        ...PLATFORM_STAFF,
        ...PLATFORM_TECHNICIAN,
        ...CUSTOMER_MENU,
        ...OPERATOR_MENU,
    ];
    const seen = new Set<string>();
    const unique: NavItem[] = [];
    for (const item of all) {
        if (seen.has(item.href)) continue;
        seen.add(item.href);
        unique.push(item);
    }
    return unique;
})();

function matches(pathname: string, href: string): boolean {
    return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Whether the given persona+role may visit `pathname`. Routes not governed by
 * any menu fail open (return true) so new pages don't 404 behind the guard.
 */
export function canAccessRoute(
    pathname: string,
    role: Role,
    orgType?: string,
): boolean {
    const persona = resolvePersona(orgType);
    const menu = navItemsForRole(role, orgType);
    if (menu.some((item) => matches(pathname, item.href))) return true;
    if (extraRoutesByPersona[persona].some((href) => matches(pathname, href))) {
        return true;
    }
    // Unknown to every persona → unrestricted (fail open).
    const governed = [...governedRoutes].some((href) => matches(pathname, href));
    return !governed;
}
