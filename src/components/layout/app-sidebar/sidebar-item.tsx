'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';

import { cn } from '@/lib/cn';

type SidebarItemsProps = Readonly<{
    label: string;
    href: string;
    icon: LucideIcon;
    collapsed?: boolean;
}>;

export function SidebarItems({
    label,
    href,
    icon: Icon,
    collapsed = false,
}: SidebarItemsProps) {
    const pathname = usePathname();
    const isActive = pathname === href || pathname.startsWith(`${href}/`);

    return (
        <Link
            href={href}
            title={collapsed ? label : undefined}
            className={cn(
                `
                group relative flex items-center rounded-xl
                px-3 py-3 text-sm font-medium
                transition-colors duration-200
                `,
                // Icon stays left-aligned in both states (no justify/gap toggle)
                // so it never shifts or jitters while the label animates.
                isActive
                    ? 'bg-[color-mix(in_srgb,var(--primary-light)_32%,transparent)] text-white ring-1 ring-[color-mix(in_srgb,var(--primary-light)_45%,transparent)]'
                    : 'text-white/70 hover:bg-[color-mix(in_srgb,var(--primary-light)_22%,transparent)] hover:text-white',
            )}
        >
            <Icon
                size={19}
                className="relative z-10 shrink-0 transition-transform duration-200 group-hover:scale-110"
            />

            <span
                // Inline transition so the global `html.theme-ready *` rule
                // (higher specificity) doesn't override it — otherwise the label
                // would snap instead of easing with the sidebar. The left gap
                // lives in `ps-3` (padding, clipped by max-w-0) rather than a
                // flex gap, so the icon has no trailing gap when collapsed.
                style={{
                    transition:
                        'max-width 380ms cubic-bezier(0.4, 0, 0.2, 1), opacity 300ms cubic-bezier(0.4, 0, 0.2, 1)',
                }}
                className={cn(
                    'relative z-10 truncate whitespace-nowrap ps-3',
                    collapsed
                        ? 'max-w-0 opacity-0'
                        : 'max-w-44 opacity-100',
                )}
            >
                {label}
            </span>
        </Link>
    );
}
