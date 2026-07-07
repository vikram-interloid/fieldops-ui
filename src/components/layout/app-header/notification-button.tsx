'use client';

import Link from 'next/link';
import { Bell } from 'lucide-react';

import { useMounted } from '@/hooks/use-mounted';
import { useNotificationsStore } from '@/store/notifications-store';

export function NotificationButton() {
    const mounted = useMounted();
    const unread = useNotificationsStore(
        (s) => s.items.filter((n) => !n.read).length,
    );
    const showBadge = mounted && unread > 0;

    return (
        <Link
            href="/notifications"
            aria-label="Notifications"
            className="
                relative flex h-10 w-10 items-center justify-center
                rounded-xl
                text-[var(--text-secondary)]
                transition-colors duration-200
                hover:text-[var(--primary)]
                hover:bg-[color-mix(in_srgb,var(--primary)_8%,transparent)]
            "
        >
            <Bell size={18} />
            {showBadge && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--danger)] px-1 text-[10px] font-semibold text-white">
                    {unread > 9 ? '9+' : unread}
                </span>
            )}
        </Link>
    );
}
