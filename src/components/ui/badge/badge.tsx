import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

export type BadgeVariant =
    | 'neutral'
    | 'primary'
    | 'success'
    | 'warning'
    | 'danger';

const badgeVariants: Record<BadgeVariant, string> = {
    neutral:
        'bg-[color-mix(in_srgb,var(--text-secondary)_15%,transparent)] text-[var(--text-secondary)]',
    primary:
        'bg-[color-mix(in_srgb,var(--primary)_15%,transparent)] text-[var(--primary)]',
    success:
        'bg-[color-mix(in_srgb,var(--success)_15%,transparent)] text-[var(--success)]',
    warning:
        'bg-[color-mix(in_srgb,var(--warning)_18%,transparent)] text-[var(--warning)]',
    danger:
        'bg-[color-mix(in_srgb,var(--danger)_15%,transparent)] text-[var(--danger)]',
};

type BadgeProps = Readonly<{
    children: ReactNode;
    variant?: BadgeVariant;
    className?: string;
}>;

export function Badge({
    children,
    variant = 'neutral',
    className,
}: BadgeProps) {
    return (
        <span
            className={cn(
                `
                inline-flex
                items-center
                rounded-full
                px-2.5
                py-0.5
                text-xs
                font-medium
                `,
                badgeVariants[variant],
                className,
            )}
        >
            {children}
        </span>
    );
}
