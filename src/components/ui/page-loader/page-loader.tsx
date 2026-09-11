import { cn } from '@/lib/cn';

type PageLoaderProps = Readonly<{
    /** Caption under the mark. */
    label?: string;
    /**
     * `page` fills the routed content area (default).
     * `screen` covers the viewport — for the pre-layout auth/boot gate.
     */
    variant?: 'page' | 'screen';
    className?: string;
}>;

/**
 * Full-area branded loader: a sweeping ring around the FieldOps mark with a
 * pulsing halo and three stepping dots.
 *
 * Animations are CSS keyframes (see globals.css) rather than framer-motion, so
 * they keep running while React renders the incoming route — a JS-driven
 * loader stutters at exactly the moment it needs to look smooth. Honours
 * prefers-reduced-motion.
 */
export function PageLoader({
    label = 'Loading',
    variant = 'page',
    className,
}: PageLoaderProps) {
    return (
        <div
            role="status"
            aria-live="polite"
            aria-busy="true"
            className={cn(
                'flex w-full flex-col items-center justify-center gap-5',
                variant === 'screen'
                    ? 'h-screen bg-[var(--background)]'
                    : 'min-h-[60vh]',
                className,
            )}
        >
            <div className="relative flex h-20 w-20 items-center justify-center">
                {/* Halo */}
                <span
                    aria-hidden
                    className="loader-pulse absolute inset-0 rounded-full bg-[color-mix(in_srgb,var(--primary)_22%,transparent)] blur-md"
                    style={{ animation: 'loaderPulse 1.8s ease-in-out infinite' }}
                />

                {/* Sweeping ring — one transparent side makes the spin read. */}
                <span
                    aria-hidden
                    className="loader-spin absolute inset-0 rounded-full border-[3px] border-[color-mix(in_srgb,var(--primary)_18%,transparent)] border-t-[var(--primary)]"
                    style={{ animation: 'loaderSpin 0.9s linear infinite' }}
                />

                {/* Brand mark */}
                <img
                    src="/Fieldops_logo.png"
                    alt=""
                    aria-hidden
                    className="relative h-11 w-11 rounded-full object-contain p-1"
                />
            </div>

            <div className="flex flex-col items-center gap-2.5">
                <span className="text-sm font-medium text-[var(--text-secondary)]">
                    {label}
                </span>

                <span aria-hidden className="flex items-center gap-1.5">
                    {[0, 1, 2].map((i) => (
                        <span
                            key={i}
                            className="loader-bounce h-1.5 w-1.5 rounded-full bg-[var(--primary)]"
                            style={{
                                animation: 'loaderBounce 1.2s ease-in-out infinite',
                                animationDelay: `${i * 0.15}s`,
                            }}
                        />
                    ))}
                </span>
            </div>
        </div>
    );
}
