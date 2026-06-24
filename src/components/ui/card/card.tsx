import { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type CardProps = Readonly<{
    children: ReactNode;
    className?: string;
}>;

export function Card({
    children,
    className
}: CardProps) {
    return (
        <div className={cn(
            `
            bg-[var(--surface)]
            p-6
            border
            border-[var(--border)]
            rounded-[var(--radius-lg)]
            shadow-sm
            `,
            className,
        )}
        >
            {children}
        </div>
    );
}
