/**
 * Auth page backdrop: plain page background with two small monoline
 * illustrations tucked into opposite corners — a service van heading to a
 * dropped pin (bottom-left) and a small pin cluster (top-right). Single
 * stroke weight, no fills, drawn in a primary tint so they sit back and
 * track the theme. Hidden on small screens where they'd crowd the card.
 */
export function AuthBackdrop() {
    const ink = 'color-mix(in srgb, var(--primary) 45%, transparent)';
    const inkSoft = 'color-mix(in srgb, var(--primary) 28%, transparent)';

    return (
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden lg:block">
            {/* Service van en route to a job — bottom-left corner */}
            <svg
                className="absolute bottom-10 left-10 w-72"
                viewBox="0 0 480 190"
                fill="none"
                stroke={ink}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                {/* van body */}
                <path d="M40 128V84c0-6 5-11 11-11h96c4 0 8 2 10 5l22 30h26c6 0 11 5 11 11v9" />
                <path d="M40 128h14" />
                <path d="M92 128h70" />
                <path d="M200 128h16" />
                {/* windscreen + door line */}
                <path d="M147 73v35h30" />
                <path d="M108 73v55" />
                {/* wheels */}
                <circle cx="73" cy="128" r="14" />
                <circle cx="181" cy="128" r="14" />
                {/* roof rack ladder */}
                <path d="M60 66h80" strokeDasharray="12 8" />
                {/* dashed route to the pin */}
                <path
                    d="M230 142c60 10 120 10 158 -28"
                    strokeDasharray="2 14"
                    strokeWidth="4"
                    stroke={inkSoft}
                />
                {/* destination pin */}
                <path d="M404 96c0 14 -11 24 -16 30 -5 -6 -16 -16 -16 -30a16 16 0 1 1 32 0z" />
                <circle cx="388" cy="95" r="5" />
                {/* ground tick under the pin */}
                <path d="M376 138h24" stroke={inkSoft} />
            </svg>

            {/* Small pin cluster — top-right corner */}
            <svg
                className="absolute right-14 top-12 w-40"
                viewBox="0 0 260 140"
                fill="none"
                stroke={inkSoft}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M74 34c0 12 -9 20 -13 25 -4 -5 -13 -13 -13 -25a13 13 0 1 1 26 0z" />
                <circle cx="61" cy="33" r="4" />
                <path d="M186 64c0 12 -9 20 -13 25 -4 -5 -13 -13 -13 -25a13 13 0 1 1 26 0z" />
                <circle cx="173" cy="63" r="4" />
                {/* dashed hop between the two */}
                <path d="M78 66c26 22 56 26 82 14" strokeDasharray="2 12" />
            </svg>
        </div>
    );
}
