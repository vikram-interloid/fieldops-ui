'use client';

import { Card } from '@/components/ui/card';
import { cn } from '@/lib/cn';

import type { DashboardSectionProps } from './dashboard-section.types';

export function DashboardSection({
    title,
    subtitle,
    actions,
    children,
    className,
    hover = true,
}: DashboardSectionProps) {
    return (
        <Card hover={hover} className={cn('flex h-full flex-col', className)}>
            <header className="mb-5 flex items-start justify-between gap-4">
                <div>
                    <h2 className="text-lg font-semibold text-[var(--foreground)]">
                        {title}
                    </h2>

                    {subtitle && (
                        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                            {subtitle}
                        </p>
                    )}
                </div>

                {actions && (
                    <div className="flex items-center gap-2">
                        {actions}
                    </div>
                )}
            </header>

            <div className="flex-1">
                {children}
            </div>
        </Card>
    );
}
