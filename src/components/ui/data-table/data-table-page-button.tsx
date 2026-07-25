import { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function PageBtn({
    label,
    onClick,
    disabled,
    children,
}: Readonly<{
    label: string;
    onClick: () => void;
    disabled: boolean;
    children: ReactNode;
}>) {
    return (
        <button
            type="button"
            aria-label={label}
            onClick={onClick}
            disabled={disabled}
            className={cn(
                'flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border)] text-[var(--text-secondary)] transition-colors',
                'hover:text-[var(--text-primary)] disabled:opacity-40',
            )}
        >
            {children}
        </button>
    );
}
