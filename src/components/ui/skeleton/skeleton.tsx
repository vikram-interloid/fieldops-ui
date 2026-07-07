import { cn } from '@/lib/cn';

export function Skeleton({ className }: { className?: string }) {
    return (
        <div
            className={cn(
                'animate-pulse rounded-md bg-[color-mix(in_srgb,var(--text-secondary)_18%,transparent)]',
                className,
            )}
        />
    );
}
