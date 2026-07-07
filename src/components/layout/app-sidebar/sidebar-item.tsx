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
                collapsed ? 'justify-center gap-0' : 'gap-3',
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
                className={cn(
                    `
                    relative z-10 truncate whitespace-nowrap
                    transition-[max-width,opacity] duration-[450ms] ease-out
                    `,
                    collapsed
                        ? 'max-w-0 opacity-0'
                        : 'max-w-40 opacity-100',
                )}
            >
                {label}
            </span>
        </Link>
    );
}
