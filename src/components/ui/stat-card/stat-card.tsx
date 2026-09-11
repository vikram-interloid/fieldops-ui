import type { LucideIcon } from 'lucide-react';
import { TrendingDown, TrendingUp, Minus } from 'lucide-react';

import { cn } from '@/lib/cn';
import { Card } from '../card';

export type StatCardTone =
    | 'primary'
    | 'info'
    | 'warning'
    | 'danger'
    | 'success';

const TONE_COLOR: Record<StatCardTone, string> = {
    primary: 'var(--primary)',
    info: 'var(--chart-open)',
    warning: 'var(--warning)',
    danger: 'var(--danger)',
    success: 'var(--success)',
};

type StatCardProps = Readonly<{
    title: string;
    value: string;
    change?: string;
    icon?: LucideIcon;
    /** Accent colour for the card (left bar + icon), e.g. by status. */
    tone?: StatCardTone;
}>;

export function StatCard({
    title,
    value,
    change,
    icon: Icon,
    tone = 'primary',
}: StatCardProps) {
    const isNegative = change?.trim().startsWith('-');
    const isNeutral = !change || change.trim().startsWith('0') || change.trim().startsWith('On');

    let TrendIcon = Minus;
    if (!isNeutral) {
        TrendIcon = isNegative ? TrendingDown : TrendingUp;
    }

    let badgeStyle = 'bg-[var(--surface-muted)] text-[var(--text-secondary)] border-[var(--border-subtle)]';
    if (!isNeutral) {
        badgeStyle = isNegative
            ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
            : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
    }

    return (
        <Card
            hover
            style={{ ['--tone' as string]: TONE_COLOR[tone] }}
            className="group relative overflow-hidden p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--border-primary)] hover:shadow-[0_8px_20px_-6px_color-mix(in_srgb,var(--tone)_35%,transparent)]"
        >
            {/* Left side accent gradient bar */}
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-[var(--tone)] to-[color-mix(in_srgb,var(--tone)_45%,transparent)] opacity-70 transition-opacity duration-300 group-hover:opacity-100" />

            <div className="flex items-start justify-between gap-4 pl-1">
                <div className="min-w-0 flex-1 space-y-2.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                        {title}
                    </p>

                    <h3 className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
                        {value}
                    </h3>

                    {change && (
                        <div className="pt-0.5">
                            <span
                                className={cn(
                                    'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors',
                                    badgeStyle,
                                )}
                            >
                                <TrendIcon size={12} />
                                <span>{change}</span>
                            </span>
                        </div>
                    )}
                </div>

                {Icon && (
                    <div
                        className="
                            flex h-12 w-12 shrink-0 items-center justify-center
                            rounded-2xl
                            bg-[color-mix(in_srgb,var(--tone)_12%,transparent)]
                            text-[var(--tone)]
                            ring-1 ring-[color-mix(in_srgb,var(--tone)_25%,transparent)]
                            transition-all duration-300
                            group-hover:scale-110 group-hover:rotate-3
                        "
                    >
                        <Icon size={22} />
                    </div>
                )}
            </div>
        </Card>
    );
}
