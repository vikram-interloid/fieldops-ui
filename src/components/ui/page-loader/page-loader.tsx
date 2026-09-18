import { cn } from '@/lib/cn';

type PageLoaderProps = Readonly<{
    /** Caption under the mark. */
    label?: string;
    /** Subtext or status detail. */
    description?: string;
    /**
     * `page` fills the routed content area (default).
     * `screen` covers the viewport — for the pre-layout auth/boot gate.
     */
    variant?: 'page' | 'screen';
    className?: string;
}>;

/**
 * Modern branded loader:
 * - Dynamic animated background with glowing orbs, geometric floating shapes,
 *   and moving objects drifting organically behind a frosted, blurred backdrop.
 * - Central modern glassmorphic island with smooth entrance transition,
 *   counter-rotating concentric orbital rings, glowing ambient pulse,
 *   breathing FieldOps mark, and high-tech indeterminate progress beam.
 *
 * Animations are pure CSS keyframes (see globals.css) running on the GPU
 * compositor thread so they remain butter-smooth even during heavy React rendering.
 * Fully honours prefers-reduced-motion.
 */
export function PageLoader({
    label = 'Loading FieldOps',
    description,
    variant = 'page',
    className,
}: PageLoaderProps) {
    return (
        <div
            role="status"
            aria-live="polite"
            aria-busy="true"
            className={cn(
                'relative flex w-full flex-col items-center justify-center overflow-hidden',
                variant === 'screen'
                    ? 'fixed inset-0 z-50 h-screen w-screen bg-[var(--background)]'
                    : 'min-h-[60vh] rounded-2xl bg-[var(--background)] py-12',
                className,
            )}
        >
            {/* ── Background: moving objects behind blurred backdrop ── */}
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 overflow-hidden"
            >
                {/* Subtle base radial wash */}
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_35%,color-mix(in_srgb,var(--primary)_14%,transparent),transparent)]" />

                {/* Moving Object 1: Primary Teal Aurora Orb */}
                <div className="loader-float-1 absolute -top-24 -left-20 h-96 w-96 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--primary)_40%,transparent)_0%,transparent_70%)] opacity-70 blur-2xl" />

                {/* Moving Object 2: Deep Sky / Cyan Floating Orb */}
                <div className="loader-float-2 absolute -bottom-28 -right-16 h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,#0284c7_35%,transparent)_0%,transparent_70%)] opacity-60 blur-3xl" />

                {/* Moving Object 3: Indigo / Violet Accent Orb */}
                <div className="loader-float-3 absolute top-1/4 -right-24 h-80 w-80 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,#6366f1_30%,transparent)_0%,transparent_70%)] opacity-50 blur-2xl" />

                {/* Moving Object 4: Floating Rounded Geometric Glass Shape with rotation */}
                <div className="loader-float-shape-1 absolute top-1/6 left-1/4 h-56 w-56 rounded-[2.5rem] border border-[color-mix(in_srgb,var(--primary)_30%,transparent)] bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] shadow-2xl" />

                {/* Moving Object 5: Floating Elongated Pill Object */}
                <div className="loader-float-shape-2 absolute bottom-1/5 right-1/4 h-32 w-64 rounded-full border border-[color-mix(in_srgb,#38bdf8_25%,transparent)] bg-[color-mix(in_srgb,#38bdf8_8%,transparent)] shadow-xl" />

                {/* Moving Object 6: Secondary Dashed Orbital Ring Object */}
                <div className="loader-float-shape-3 absolute top-1/2 left-1/8 h-48 w-48 rounded-full border-2 border-dashed border-[color-mix(in_srgb,var(--primary)_25%,transparent)] opacity-40" />

                {/* Frosted blurred backdrop over the moving objects */}
                <div className="absolute inset-0 backdrop-blur-[45px] bg-[color-mix(in_srgb,var(--background)_80%,transparent)]" />

                {/* Subtle tech dot matrix pattern */}
                <div className="absolute inset-0 bg-[radial-gradient(var(--text-secondary)_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.06] dark:opacity-[0.1]" />

                {/* Vignette edge blending */}
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,var(--background)_100%)] opacity-50" />
            </div>

            {/* ── Central Loader Island: Modern Glassmorphic Container with Entrance Transition ── */}
            <div className="loader-fade-in relative z-10 flex flex-col items-center gap-6 rounded-3xl border border-[color-mix(in_srgb,var(--text-primary)_8%,transparent)] bg-[color-mix(in_srgb,var(--surface)_70%,transparent)] px-8 py-7 shadow-[0_20px_50px_rgba(0,0,0,0.08)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.4)] backdrop-blur-xl sm:px-10 sm:py-8">
                {/* Concentric Orbiting Mark */}
                <div className="relative flex h-24 w-24 items-center justify-center">
                    {/* Ambient pulse glow */}
                    <div
                        aria-hidden
                        className="loader-pulse-glow absolute inset-0 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--primary)_40%,transparent)_0%,transparent_75%)]"
                    />

                    {/* Outer counter-rotating dashed ring */}
                    <div
                        aria-hidden
                        className="loader-spin-reverse absolute inset-0 rounded-full border border-dashed border-[color-mix(in_srgb,var(--primary)_30%,transparent)]"
                    />

                    {/* Active SVG dynamic orbital track */}
                    <svg
                        aria-hidden
                        className="loader-dash-rotate absolute inset-1 h-[88px] w-[88px]"
                        viewBox="0 0 88 88"
                    >
                        <defs>
                            <linearGradient
                                id="fieldops-loader-gradient"
                                x1="0%"
                                y1="0%"
                                x2="100%"
                                y2="100%"
                            >
                                <stop
                                    offset="0%"
                                    stopColor="var(--primary)"
                                    stopOpacity="0.1"
                                />
                                <stop
                                    offset="65%"
                                    stopColor="var(--primary)"
                                    stopOpacity="0.8"
                                />
                                <stop
                                    offset="100%"
                                    stopColor="var(--primary-light, #14b8b8)"
                                    stopOpacity="1"
                                />
                            </linearGradient>
                        </defs>
                        {/* Dim track */}
                        <circle
                            cx="44"
                            cy="44"
                            r="38"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            className="text-[color-mix(in_srgb,var(--text-secondary)_15%,transparent)]"
                        />
                        {/* Sweeping gradient arc */}
                        <circle
                            cx="44"
                            cy="44"
                            r="38"
                            fill="none"
                            stroke="url(#fieldops-loader-gradient)"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            strokeDasharray="238"
                            strokeDashoffset="70"
                        />
                    </svg>

                    {/* Brand mark node */}
                    <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-[color-mix(in_srgb,var(--text-primary)_10%,transparent)] bg-[color-mix(in_srgb,var(--surface)_90%,var(--background))] shadow-[inset_0_1px_1px_rgba(255,255,255,0.25),0_4px_12px_rgba(0,0,0,0.06)]">
                        <img
                            src="/Fieldops_logo.png"
                            alt=""
                            aria-hidden
                            className="loader-logo-breathe h-8 w-8 rounded-full object-contain p-0.5"
                        />
                    </div>
                </div>

                {/* Status text & modern progress beam */}
                <div className="flex flex-col items-center gap-3 text-center">
                    <div className="flex items-center gap-2">
                        <span className="relative flex h-2 w-2">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--primary)] opacity-75" />
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--primary)]" />
                        </span>
                        <span className="text-sm font-semibold tracking-wide text-[var(--text-primary)]">
                            {label}
                        </span>
                    </div>

                    {description && (
                        <p className="max-w-[240px] text-xs text-[var(--text-secondary)]">
                            {description}
                        </p>
                    )}

                    {/* Modern sleek indeterminate progress beam */}
                    <div
                        aria-hidden
                        className="relative h-1 w-40 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--text-secondary)_15%,transparent)]"
                    >
                        <div className="loader-progress-track h-full w-24 rounded-full bg-[linear-gradient(90deg,transparent,var(--primary),var(--primary-light,#14b8b8),#38bdf8,transparent)]" />
                    </div>

                    <span
                        aria-hidden
                        className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-secondary)] opacity-70"
                    >
                        Please wait
                    </span>
                </div>
            </div>
        </div>
    );
}
