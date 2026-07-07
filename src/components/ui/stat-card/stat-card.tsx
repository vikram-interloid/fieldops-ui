import type { LucideIcon } from 'lucide-react';
import { TrendingDown, TrendingUp } from 'lucide-react';

import { cn } from '@/lib/cn';
import { Card } from '../card';

type StatCardProps = Readonly<{
  title: string;
  value: string;
  change?: string;
  icon?: LucideIcon;
}>;

export function StatCard({ title, value, change, icon: Icon }: StatCardProps) {
  const isNegative = change?.trim().startsWith('-');
  const TrendIcon = isNegative ? TrendingDown : TrendingUp;

  return (
    <Card hover className="group">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <p className="text-sm font-medium text-[var(--text-secondary)]">
            {title}
          </p>
          <h3 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            {value}
          </h3>

          {change && (
            <div
              className={cn(
                'inline-flex items-center gap-1 text-sm font-medium',
                isNegative
                  ? 'text-[var(--danger)]'
                  : 'text-[var(--success)]',
              )}
            >
              <TrendIcon size={14} />
              <span>{change}</span>
            </div>
          )}
        </div>

        {Icon && (
          <div
            className="
              flex h-11 w-11 shrink-0 items-center justify-center
              rounded-xl
              bg-[color-mix(in_srgb,var(--primary)_12%,transparent)]
              text-[var(--primary)]
              transition-transform duration-300
              group-hover:scale-110
            "
          >
            <Icon size={20} />
          </div>
        )}
      </div>
    </Card>
  );
}
