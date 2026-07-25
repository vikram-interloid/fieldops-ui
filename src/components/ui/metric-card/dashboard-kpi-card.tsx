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
        icon: 'bg-primary/10 text-primary',
        trend: 'text-primary',
    },
    success: {
        icon: 'bg-green-500/10 text-green-600 dark:text-green-400',
        trend: 'text-green-600 dark:text-green-400',
    },
    warning: {
        icon: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
        trend: 'text-amber-600 dark:text-amber-400',
    },
    danger: {
        icon: 'bg-red-500/10 text-red-600 dark:text-red-400',
        trend: 'text-red-600 dark:text-red-400',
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

    const TrendIcon =
        trendDirection === 'up'
            ? TrendingUp
            : trendDirection === 'down'
              ? TrendingDown
              : Minus;

    return (
        <Card
            hover
            onClick={onClick}
            className={cn(
                'group p-5 transition-all',
                onClick && 'cursor-pointer',
            )}
        >
            <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1 space-y-2">
                    <p className="text-sm font-medium text-[var(--text-secondary)]">
                        {title}
                    </p>

                    {loading ? (
                        <div className="h-9 w-20 animate-pulse rounded-md bg-[var(--surface-muted)]" />
                    ) : (
                        <h3 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                            {value}
                        </h3>
                    )}

                    {(trend || subtitle) && (
                        <div className="flex flex-wrap items-center gap-3 text-sm">
                            {trend && (
                                <div
                                    className={cn(
                                        'inline-flex items-center gap-1 font-medium',
                                        styles.trend,
                                    )}
                                >
                                    <TrendIcon size={14} />
                                    <span>{trend}</span>
                                </div>
                            )}

                            {subtitle && (
                                <span className="text-[var(--text-secondary)]">
                                    {subtitle}
                                </span>
                            )}
                        </div>
                    )}
                </div>

                <div
                    className={cn(
                        'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110',
                        styles.icon,
                    )}
                >
                    <Icon size={22} />
                </div>
            </div>
        </Card>
    );
}
