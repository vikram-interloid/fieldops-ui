'use client';

import type { LucideIcon } from 'lucide-react';
import { TrendingDown, TrendingUp, Minus } from 'lucide-react';

import { Card } from '@/components/ui/card';
import { cn } from '@/lib/cn';

export type DashboardKpiCardProps = Readonly<{
    title: string;
    value: string | number;
    icon: LucideIcon;

    trend?: string;
    trendDirection?: 'up' | 'down' | 'neutral';

    subtitle?: string;

    variant?: 'default' | 'success' | 'warning' | 'danger';

    loading?: boolean;

    onClick?: () => void;
}>;

const variantStyles = {
    default: {
        accent: 'from-[var(--primary)] to-cyan-400',
        iconBg: 'bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-[var(--primary)] ring-1 ring-[color-mix(in_srgb,var(--primary)_25%,transparent)]',
        glow: 'group-hover:shadow-[0_8px_20px_-6px_rgba(0,151,151,0.25)]',
    },
    success: {
        accent: 'from-emerald-500 to-teal-400',
        iconBg: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 ring-1 ring-emerald-500/25',
        glow: 'group-hover:shadow-[0_8px_20px_-6px_rgba(16,185,129,0.25)]',
    },
    warning: {
        accent: 'from-amber-500 to-orange-400',
        iconBg: 'bg-amber-500/12 text-amber-600 dark:text-amber-400 ring-1 ring-amber-500/25',
        glow: 'group-hover:shadow-[0_8px_20px_-6px_rgba(245,158,11,0.25)]',
    },
    danger: {
        accent: 'from-rose-500 to-red-500',
        iconBg: 'bg-rose-500/12 text-rose-600 dark:text-rose-400 ring-1 ring-rose-500/25',
        glow: 'group-hover:shadow-[0_8px_20px_-6px_rgba(244,63,94,0.25)]',
    },
} as const;

export function DashboardKpiCard({
    title,
    value,
    icon: Icon,
    trend,
    trendDirection = 'neutral',
    subtitle,
    variant = 'default',
    loading = false,
    onClick,
}: DashboardKpiCardProps) {
    const styles = variantStyles[variant];

    let TrendIcon = Minus;
    if (trendDirection === 'up') {
        TrendIcon = TrendingUp;
    } else if (trendDirection === 'down') {
        TrendIcon = TrendingDown;
    }

    let trendBadgeStyle = 'bg-[var(--surface-muted)] text-[var(--text-secondary)] border-[var(--border-subtle)]';
    if (trendDirection === 'up') {
        trendBadgeStyle = 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
    } else if (trendDirection === 'down') {
        trendBadgeStyle = 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20';
    }

    return (
        <Card
            hover
            onClick={onClick}
            className={cn(
                'group relative overflow-hidden p-5 transition-all duration-300',
                'hover:-translate-y-1 hover:border-[var(--border-primary)]',
                styles.glow,
                onClick && 'cursor-pointer',
            )}
        >
            {/* Left side accent gradient line */}
            <div
                className={cn(
                    'absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b transition-opacity duration-300 opacity-80 group-hover:opacity-100',
                    styles.accent,
                )}
            />

            <div className="flex items-start justify-between gap-4 pl-1">
                <div className="min-w-0 flex-1 space-y-2.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                        {title}
                    </p>

                    {loading ? (
                        <div className="h-9 w-24 animate-pulse rounded-lg bg-[var(--surface-muted)]" />
                    ) : (
                        <h3 className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
                            {value}
                        </h3>
                    )}

                    {(trend || subtitle) && (
                        <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs">
                            {trend && (
                                <span
                                    className={cn(
                                        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-semibold transition-colors',
                                        trendBadgeStyle,
                                    )}
                                >
                                    <TrendIcon size={12} />
                                    <span>{trend}</span>
                                </span>
                            )}

                            {subtitle && (
                                <span className="text-[var(--text-secondary)] font-medium">
                                    {subtitle}
                                </span>
                            )}
                        </div>
                    )}
                </div>

                <div
                    className={cn(
                        'flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-all duration-300 group-hover:scale-110 group-hover:rotate-3',
                        styles.iconBg,
                    )}
                >
                    <Icon size={22} />
                </div>
            </div>
        </Card>
    );
}
