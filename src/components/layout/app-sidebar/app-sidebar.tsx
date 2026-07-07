'use client';

import { PanelLeftClose, PanelLeftOpen, Zap } from 'lucide-react';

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

    return (
        <aside
            style={{ width: collapsed ? 68 : 248 }}
            className="
                relative flex h-screen shrink-0 flex-col overflow-hidden
                bg-transparent text-white
                transition-[width] duration-[450ms] ease-out
            "
        >
            {/* Brand */}
            <div
                className={cn(
                    'flex items-center px-5 py-6',
                    collapsed ? 'justify-center gap-0 px-0' : 'gap-3',
                )}
            >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-white/15 ring-1 ring-white/20">
                    <Zap size={20} className="text-white" />
                </div>

                <div
                    className={cn(
                        'overflow-hidden whitespace-nowrap transition-[max-width,opacity] duration-[450ms] ease-out',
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
                    rounded-full bg-[var(--surface)]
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
                        className={cn(
                            'overflow-hidden whitespace-nowrap transition-[max-width,opacity] duration-[450ms] ease-out',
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
