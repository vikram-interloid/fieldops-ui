'use client';

import { Search } from 'lucide-react';

export function SearchBar() {
    return (
        <div
            className="
                hidden md:flex h-10 w-full max-w-md items-center gap-2
                rounded-xl
                bg-[var(--field)] px-3
                transition-all duration-200
                focus-within:ring-2
                focus-within:ring-[color-mix(in_srgb,var(--primary)_25%,transparent)]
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
