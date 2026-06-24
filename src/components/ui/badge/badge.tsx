import type { ReactNode } from "react";

type BadgeProps = Readonly<{
    children: ReactNode;
}>;

export function Badge({
    children,
}: BadgeProps) {
    return (
        <span
            className="
            inline-flex
            items-center
            rounded-full
            bg-amber-200
            "
        >
            {children}
        </span>
    );
}
