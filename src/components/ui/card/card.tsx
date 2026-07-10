'use client';

import { ReactNode, createContext, useContext } from 'react';
import { cn } from '@/lib/cn';

export type CardVariant = 'bordered' | 'floating';

const CardVariantContext = createContext<CardVariant>('floating');

/**
 * Sets the default visual style for every <Card> rendered inside it, so a whole
 * page can opt into the borderless "floating" look without threading a prop
 * through each component. An explicit `variant` on a Card still wins.
 */
export function CardSurface({
    variant,
    children,
}: Readonly<{ variant: CardVariant; children: ReactNode }>) {
    return (
        <CardVariantContext.Provider value={variant}>
            {children}
        </CardVariantContext.Provider>
    );
}

type CardProps = Readonly<{
    children: ReactNode;
    className?: string;
    hover?: boolean;
    variant?: CardVariant;
}>;

export function Card({ children, className, hover = false, variant }: CardProps) {
    const contextVariant = useContext(CardVariantContext);
    const floating = (variant ?? contextVariant) === 'floating';

    return (
        <div
            className={cn(
                // Subtle "glass": slightly translucent surface + light backdrop
                // blur, with a visible neutral border so every card reads as a
                // distinct component (including in dark mode).
                'p-6 rounded-[var(--radius-lg)] border border-[var(--border)] transition-all duration-300 ease-out',
                'bg-[color-mix(in_srgb,var(--surface)_90%,transparent)] backdrop-blur-md',
                floating
                    ? 'shadow-[0_1px_2px_rgba(0,0,0,0.06),0_10px_28px_-8px_rgba(0,0,0,0.18)]'
                    : 'shadow-sm',
                hover &&
                    (floating
                        ? 'hover:-translate-y-0.5 hover:shadow-[0_2px_6px_rgba(0,0,0,0.08),0_18px_38px_-12px_rgba(0,0,0,0.24)]'
                        : 'hover:shadow-lg'),
                className,
            )}
        >
            {children}
        </div>
    );
}
