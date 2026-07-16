'use client';

import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';

import { navItemsForRole } from '@/config/navigation';
import { cn } from '@/lib/cn';
import { useMounted } from '@/hooks/use-mounted';
import { useUiStore } from '@/store/ui-store';
import { useAuthStore } from '@/store/auth-store';

import { SidebarItems } from './sidebar-item';

export function AppSidebar() {
    const mounted = useMounted();
    const collapsed = useUiStore((s) => s.sidebarCollapsed);
    const toggleSidebar = useUiStore((s) => s.toggleSidebar);
    const role = useAuthStore((s) => s.role);
    const orgType = useAuthStore((s) => s.user?.orgType);
    // Use the default role until mounted to match server-rendered markup.
    const items = navItemsForRole(
        mounted ? role : 'admin',
        mounted ? orgType : undefined,
    );

    // Inline transitions: a global `html.theme-ready *` rule sets a `transition`
    // shorthand on every element (higher specificity than utility classes),
    // which would otherwise override these and make the width snap instantly.
    // Inline styles win, so the collapse/expand actually eases.
    const ease = 'cubic-bezier(0.4, 0, 0.2, 1)';
    const widthTransition = `width 380ms ${ease}`;
    const labelTransition = `max-width 380ms ${ease}, opacity 300ms ${ease}`;

    return (
        <aside
            style={{
                width: collapsed ? 68 : 248,
                transition: widthTransition,
            }}
            className="
                relative flex h-screen shrink-0 flex-col overflow-hidden
                bg-transparent text-white
            "
        >
            {/* Brand — logo stays put (constant left padding, no justify/gap
                toggle) so it never drifts or scales while the width animates. */}
            <div className="flex items-center px-3.5 py-6">
                {/* eslint-disable-next-line @next/next/no-img-element */}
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

            {/* Collapse toggle */}
            <button
                onClick={toggleSidebar}
                aria-label="Toggle sidebar"
                className="
                    absolute -right-3 top-8 z-20
                    flex h-6 w-6 items-center justify-center
                    rounded-2xl bg-[var(--surface)]
                    text-[var(--text-secondary)] shadow-md
                    ring-1 ring-[var(--border)]
                    transition-colors hover:text-[var(--primary)]
                "
            >
                {collapsed ? (
                    <PanelLeftOpen size={14} />
                ) : (
                    <PanelLeftClose size={14} />
                )}
            </button>

            {/* Navigation */}
            <nav className="flex flex-1 flex-col gap-1.5 px-3 py-2">
                {items.map((item) => (
                    <SidebarItems
                        key={item.href}
                        {...item}
                        collapsed={collapsed}
                    />
                ))}
            </nav>

            {/* User card */}
            <div className="border-t border-white/10 p-3">
                <div
                    className={cn(
                        'flex items-center rounded-xl bg-white/10 p-3',
                        collapsed ? 'justify-center gap-0' : 'gap-3',
                    )}
                >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20 text-sm font-semibold">
                        VK
                    </div>
                    <div
                        style={{ transition: labelTransition }}
                        className={cn(
                            'overflow-hidden whitespace-nowrap',
                            collapsed ? 'max-w-0 opacity-0' : 'max-w-40 opacity-100',
                        )}
                    >
                        <p className="truncate text-sm font-medium">Vikram</p>
                        <p className="truncate text-xs text-white/60">
                            Operations Admin
                        </p>
                    </div>
                </div>
            </div>
        </aside>
    );
}
