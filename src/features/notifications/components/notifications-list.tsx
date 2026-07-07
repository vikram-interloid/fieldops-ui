'use client';

import { useState } from 'react';
import {
    Bell,
    CheckCheck,
    CircleAlert,
    CircleCheck,
    Info,
    TriangleAlert,
    X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/cn';
import { useMounted } from '@/hooks/use-mounted';
import {
    useNotificationsStore,
    type NotificationType,
} from '@/store/notifications-store';

const typeMeta: Record<NotificationType, { icon: LucideIcon; color: string }> = {
    info: { icon: Info, color: 'var(--primary)' },
    success: { icon: CircleCheck, color: 'var(--success)' },
    warning: { icon: TriangleAlert, color: 'var(--warning)' },
    danger: { icon: CircleAlert, color: 'var(--danger)' },
};

export function NotificationsList() {
    const mounted = useMounted();
    const items = useNotificationsStore((s) => s.items);
    const markRead = useNotificationsStore((s) => s.markRead);
    const markAllRead = useNotificationsStore((s) => s.markAllRead);
    const remove = useNotificationsStore((s) => s.remove);
    const [filter, setFilter] = useState<'all' | 'unread'>('all');

    if (!mounted) {
        return (
            <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                    <Card key={i}>
                        <Skeleton className="h-12 w-full" />
                    </Card>
                ))}
            </div>
        );
    }

    const unreadCount = items.filter((n) => !n.read).length;
    const visible =
        filter === 'unread' ? items.filter((n) => !n.read) : items;

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setFilter('all')}
                        className={cn(
                            'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                            filter === 'all'
                                ? 'bg-[var(--primary)] text-white'
                                : 'border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                        )}
                    >
                        All ({items.length})
                    </button>
                    <button
                        onClick={() => setFilter('unread')}
                        className={cn(
                            'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                            filter === 'unread'
                                ? 'bg-[var(--primary)] text-white'
                                : 'border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                        )}
                    >
                        Unread ({unreadCount})
                    </button>
                </div>

                <Button
                    size="sm"
                    variant="outline"
                    onClick={markAllRead}
                    disabled={unreadCount === 0}
                >
                    <CheckCheck size={15} />
                    Mark all read
                </Button>
            </div>

            {visible.length === 0 ? (
                <Card>
                    <div className="flex flex-col items-center gap-2 py-10 text-center">
                        <Bell
                            size={28}
                            className="text-[var(--text-secondary)]"
                        />
                        <p className="text-sm text-[var(--text-secondary)]">
                            You’re all caught up.
                        </p>
                    </div>
                </Card>
            ) : (
                <div className="space-y-3">
                    {visible.map((n) => {
                        const meta = typeMeta[n.type];
                        return (
                            <Card
                                key={n.id}
                                className={cn(
                                    'flex items-start gap-4 p-4 transition-colors',
                                    !n.read &&
                                        'border-l-2 border-l-[var(--primary)]',
                                )}
                            >
                                <span
                                    className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                                    style={{
                                        backgroundColor: `color-mix(in srgb, ${meta.color} 14%, transparent)`,
                                        color: meta.color,
                                    }}
                                >
                                    <meta.icon size={17} />
                                </span>

                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                        <p className="font-medium text-[var(--text-primary)]">
                                            {n.title}
                                        </p>
                                        {!n.read && (
                                            <span className="h-2 w-2 rounded-full bg-[var(--primary)]" />
                                        )}
                                    </div>
                                    <p className="text-sm text-[var(--text-secondary)]">
                                        {n.message}
                                    </p>
                                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                                        {n.time}
                                    </p>
                                </div>

                                <div className="flex shrink-0 items-center gap-1">
                                    {!n.read && (
                                        <button
                                            onClick={() => markRead(n.id)}
                                            title="Mark as read"
                                            className="rounded-lg p-1.5 text-[var(--text-secondary)] transition-colors hover:bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] hover:text-[var(--primary)]"
                                        >
                                            <CheckCheck size={15} />
                                        </button>
                                    )}
                                    <button
                                        onClick={() => remove(n.id)}
                                        title="Dismiss"
                                        className="rounded-lg p-1.5 text-[var(--text-secondary)] transition-colors hover:bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] hover:text-[var(--danger)]"
                                    >
                                        <X size={15} />
                                    </button>
                                </div>
                            </Card>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
