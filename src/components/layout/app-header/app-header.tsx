'use client';

import { Menu } from 'lucide-react';
import { usePathname } from 'next/navigation';

import { navigation } from '@/config/navigation';
import { useUiStore } from '@/store/ui-store';

import { NotificationButton } from './notification-button';
import { ProfileMenu } from './profile-menu';
import { SearchBar } from './search-bar';
import { ThemeToggle } from './theme-toggle';

function usePageTitle() {
    const pathname = usePathname();
    const match = navigation.find(
        (item) =>
            pathname === item.href || pathname.startsWith(`${item.href}/`),
    );
    return match?.label ?? 'FieldOps';
}

export function AppHeader() {
    const title = usePageTitle();
    const toggleMobileSidebar = useUiStore((s) => s.toggleMobileSidebar);

    return (
        <header
            className="
                flex h-14 shrink-0 items-center justify-between gap-2.5
                border-b border-[var(--border-subtle)] bg-[var(--surface)]
                px-3.5 sm:h-16 sm:gap-4 sm:border-b-0 sm:px-6
            "
        >
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
                {/* Mobile Menu Hamburger Button */}
                <button
                    type="button"
                    onClick={toggleMobileSidebar}
                    aria-label="Open navigation menu"
                    className="
                        flex h-9 w-9 shrink-0 items-center justify-center rounded-xl
                        border border-[var(--border-subtle)] bg-[var(--surface-secondary)]
                        text-[var(--text-secondary)] transition-colors
                        hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]
                        focus:outline-none focus:ring-2 focus:ring-[var(--primary)]
                        lg:hidden
                    "
                >
                    <Menu size={19} />
                </button>

                <div className="flex min-w-0 items-center gap-2">
                    <img
                        src="/Fieldops_logo.png"
                        alt="FieldOps"
                        className="h-7 w-7 shrink-0 rounded-lg bg-primary/10 object-contain p-0.5 lg:hidden"
                    />
                    <h2 className="truncate text-base font-semibold text-[var(--text-primary)] sm:text-lg">
                        {title}
                    </h2>
                </div>
            </div>

            <div className="flex flex-1 items-center justify-end gap-1.5 sm:gap-3">
                <SearchBar />
                <ThemeToggle />
                <NotificationButton />
                <div className="mx-0.5 hidden h-6 w-px bg-[var(--border)] sm:block" />
                <ProfileMenu />
            </div>
        </header>
    );
}
