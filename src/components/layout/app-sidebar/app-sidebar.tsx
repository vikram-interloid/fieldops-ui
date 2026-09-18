'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { ChevronRight, X } from 'lucide-react';

import { navItemsForRole } from '@/config/navigation';
import { cn } from '@/lib/cn';
import { useMounted } from '@/hooks/use-mounted';
import { useUiStore } from '@/store/ui-store';
import { useAuthStore } from '@/store/auth-store';

import { SidebarItems } from './sidebar-item';

export function AppSidebar() {
    const pathname = usePathname();
    const mounted = useMounted();
    const collapsed = useUiStore((s) => s.sidebarCollapsed);
    const toggleSidebar = useUiStore((s) => s.toggleSidebar);
    const mobileSidebarOpen = useUiStore((s) => s.mobileSidebarOpen);
    const closeMobileSidebar = useUiStore((s) => s.closeMobileSidebar);

    const role = useAuthStore((s) => s.role);
    const orgType = useAuthStore((s) => s.user?.orgType);
    const user = useAuthStore((s) => s.user);

    const userName =
        mounted && user
            ? `${user.firstName} ${user.lastName}`.trim() ||
              user.customerName ||
              user.organizationName ||
              'User'
            : 'User';
    const initials =
        mounted && user
            ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() ||
              (user.customerName?.[0] ?? user.organizationName?.[0] ?? 'U').toUpperCase()
            : 'U';
    const userRole =
        role === 'admin'
            ? 'Operations Admin'
            : role.charAt(0).toUpperCase() + role.slice(1);

    const items = navItemsForRole(
        mounted ? role : 'admin',
        mounted ? orgType : undefined,
    );

    // Auto-close mobile sidebar on route change
    useEffect(() => {
        closeMobileSidebar();
    }, [pathname, closeMobileSidebar]);

    // Handle Escape key to close mobile drawer
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                closeMobileSidebar();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [closeMobileSidebar]);

    // Prevent body scroll when mobile drawer is open
    useEffect(() => {
        if (mobileSidebarOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [mobileSidebarOpen]);

    const ease = 'cubic-bezier(0.4, 0, 0.2, 1)';
    const widthTransition = `width 380ms ${ease}`;
    const labelTransition = `max-width 380ms ${ease}, opacity 300ms ${ease}`;

    return (
        <>
            {/* ── Desktop Persistent Sidebar (visible on lg: screens) ── */}
            <aside
                style={{
                    width: collapsed ? 68 : 248,
                    transition: widthTransition,
                }}
                className="
                    relative z-30 hidden h-screen shrink-0 flex-col
                    bg-transparent text-white lg:flex
                "
            >
                <div className="flex items-center px-3.5 py-6">
                    <img
                        src="/Fieldops_logo.png"
                        alt="FieldOps"
                        className="h-10 w-10 shrink-0 rounded-4xl bg-white/15 object-contain p-1 ring-1 ring-white/20"
                    />

                    <div
                        style={{ transition: labelTransition }}
                        className={cn(
                            'overflow-hidden whitespace-nowrap ps-3',
                            collapsed ? 'max-w-0 opacity-0' : 'max-w-40 opacity-100',
                        )}
                    >
                        <h1 className="text-lg font-bold leading-tight tracking-tight">
                            FieldOps
                        </h1>
                        <p className="text-xs text-white/60">
                            Field Service Platform
                        </p>
                    </div>
                </div>

                <button
                    onClick={toggleSidebar}
                    aria-label="Toggle sidebar"
                    className="
                        absolute -right-3 top-15 z-40
                        flex h-6 w-6 items-center justify-center
                        rounded-full
                        bg-surface
                        backdrop-blur-md
                        shadow-md ring-1 ring-primary
                        transition-transform duration-200 hover:scale-110
                    "
                >
                    <span className="text-primary">
                        <ChevronRight
                            size={18}
                            strokeWidth={3}
                            className={cn(
                                'pl-px',
                                collapsed ? 'rotate-0' : 'rotate-180',
                            )}
                        />
                    </span>
                </button>

                <nav className="flex flex-1 flex-col gap-1.5 px-3 py-2">
                    {items.map((item) => (
                        <SidebarItems
                            key={item.href}
                            {...item}
                            collapsed={collapsed}
                        />
                    ))}
                </nav>

                <div className="border-t border-white/10 p-3">
                    <div
                        className={cn(
                            'flex items-center rounded-xl bg-white/10 p-3',
                            collapsed ? 'justify-center gap-0' : 'gap-3',
                        )}
                    >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20 text-sm font-semibold">
                            {initials}
                        </div>
                        <div
                            style={{ transition: labelTransition }}
                            className={cn(
                                'overflow-hidden whitespace-nowrap',
                                collapsed ? 'max-w-0 opacity-0' : 'max-w-40 opacity-100',
                            )}
                        >
                            <p className="truncate text-sm font-medium">{userName}</p>
                            <p className="truncate text-xs text-white/60">
                                {userRole}
                            </p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* ── Mobile Sidebar Drawer (visible on < lg: screens) ── */}
            {/* Backdrop */}
            <div
                aria-hidden
                onClick={closeMobileSidebar}
                className={cn(
                    'fixed inset-0 z-50 bg-black/60 backdrop-blur-xs transition-opacity duration-300 lg:hidden',
                    mobileSidebarOpen
                        ? 'opacity-100 pointer-events-auto'
                        : 'opacity-0 pointer-events-none',
                )}
            />

            {/* Off-canvas Navigation Sheet */}
            <aside
                aria-label="Mobile Navigation"
                className={cn(
                    'fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col',
                    'bg-[linear-gradient(160deg,var(--sidebar)_0%,var(--sidebar-dark)_100%)] text-white shadow-2xl',
                    'transition-transform duration-300 ease-out lg:hidden',
                    mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full',
                )}
            >
                {/* Mobile Drawer Header */}
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-4.5">
                    <div className="flex items-center gap-3">
                        <img
                            src="/Fieldops_logo.png"
                            alt="FieldOps"
                            className="h-9 w-9 shrink-0 rounded-2xl bg-white/15 object-contain p-1 ring-1 ring-white/20"
                        />
                        <div>
                            <h1 className="text-base font-bold leading-tight tracking-tight">
                                FieldOps
                            </h1>
                            <p className="text-xs text-white/60">
                                Field Service Platform
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={closeMobileSidebar}
                        aria-label="Close navigation"
                        className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Mobile Navigation List */}
                <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
                    {items.map((item) => (
                        <SidebarItems
                            key={item.href}
                            {...item}
                            collapsed={false}
                            onClick={closeMobileSidebar}
                        />
                    ))}
                </nav>

                {/* Mobile User Profile Footer */}
                <div className="border-t border-white/10 p-3">
                    <div className="flex items-center gap-3 rounded-xl bg-white/10 p-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20 text-sm font-semibold">
                            {initials}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">{userName}</p>
                            <p className="truncate text-xs text-white/60">
                                {userRole}
                            </p>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    );
}
