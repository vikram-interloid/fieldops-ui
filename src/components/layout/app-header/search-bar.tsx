'use client';

import { Search } from 'lucide-react';

export function SearchBar() {
    return (
        <div
            className="
                hidden md:flex h-10 w-full max-w-md items-center gap-2
                rounded-[var(--radius-lg)]
                border border-[var(--field-border)]
                bg-[var(--field)] px-3
                shadow-[0_1px_2px_rgba(16,24,40,0.06),0_4px_12px_-4px_rgba(16,24,40,0.12)]
                transition-all duration-200
                hover:shadow-[0_2px_4px_rgba(16,24,40,0.08),0_8px_18px_-6px_rgba(16,24,40,0.18)]
                focus-within:border-[var(--primary)]
                focus-within:ring-2
                focus-within:ring-[color-mix(in_srgb,var(--primary)_30%,transparent)]
            "
        >
            <Search size={16} className="text-[var(--text-secondary)]" />
            <input
                placeholder="Search work orders, customers, assets..."
                className="
                    h-full w-full bg-transparent text-sm
                    text-[var(--text-primary)] outline-none
                    placeholder:text-[var(--text-secondary)]
                "
            />
            <kbd
                className="
                    hidden lg:inline-flex items-center rounded-md
                    bg-[var(--surface)] px-1.5
                    text-[10px] font-medium text-[var(--text-secondary)]
                "
            >
                ⌘K
            </kbd>
        </div>
    );
}
