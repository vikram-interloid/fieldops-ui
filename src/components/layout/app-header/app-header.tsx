'use client';

import { usePathname } from 'next/navigation';

import { navigation } from '@/config/navigation';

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

    return (
        <header
            className="
                flex h-16 shrink-0 items-center justify-between gap-4
                bg-[var(--surface)]
                px-6
            "
        >
            <div className="flex items-center gap-4">
                <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                    {title}
                </h2>
            </div>

            <div className="flex flex-1 items-center justify-end gap-3">
                <SearchBar />
                <ThemeToggle />
                <NotificationButton />
                <div className="mx-1 hidden h-6 w-px bg-[var(--border)] sm:block" />
                <ProfileMenu />
            </div>
        </header>
    );
}
