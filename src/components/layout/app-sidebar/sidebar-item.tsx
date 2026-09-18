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
    onClick?: () => void;
}>;

export function SidebarItems({
    label,
    href,
    icon: Icon,
    collapsed = false,
    onClick,
}: SidebarItemsProps) {
    const pathname = usePathname();
    const isActive = pathname === href || pathname.startsWith(`${href}/`);

    return (
        <Link
            href={href}
            onClick={onClick}
            className={cn(
                `
                group relative flex items-center rounded-xl
                px-3 py-3 text-sm font-medium
                transition-colors duration-200
                `,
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
            
            {collapsed && (
                <span
                    aria-hidden="true"
                    style={{
                        transition:
                            'translate 620ms cubic-bezier(0.16, 1, 1.4, 1), opacity 480ms ease-out',
                    }}
                    className={cn(
                        'pointer-events-none absolute left-full top-1/2 z-50 ml-6',
                        'whitespace-nowrap rounded-lg',
                        'border border-white/10 border-l-2 border-l-primary-light',
                        'bg-[color-mix(in_srgb,var(--primary)_14%,var(--sidebar-dark))]',
                        'px-3.5 py-2 text-sm font-medium text-white',
                        'shadow-[0_10px_30px_-6px_rgba(0,0,0,0.55)]',
                        '-translate-x-5 -translate-y-1/2 opacity-0',
                        'group-hover:translate-x-0 group-hover:opacity-100',
                    )}
                >
                    {label}
                </span>
            )}
        </Link>
    );
}
