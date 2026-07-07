import type { AppNotification } from '@/store/notifications-store';

import { apiClient } from './api-client';

/** Raw notification shape returned by the NestJS API (numeric id, ISO createdAt). */
type NotificationApi = {
    id: number;
    title: string;
    message: string;
    type: 'info' | 'success' | 'warning' | 'danger';
    read: boolean;
    createdAt: string;
};

/** Derives a short human-readable relative label from an ISO timestamp. */
function relativeTime(iso: string): string {
    const then = new Date(iso).getTime();
    if (Number.isNaN(then)) return '';
    const diff = Date.now() - then;
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(then).toLocaleDateString();
}

/** Maps an API record to the frontend AppNotification (numeric id -> string). */
function fromApi(n: NotificationApi): AppNotification {
    return {
        id: String(n.id),
        title: n.title,
        message: n.message,
        type: n.type,
        read: n.read,
        time: relativeTime(n.createdAt),
    };
}

export const notificationsService = {
    async list(): Promise<AppNotification[]> {
        const data = await apiClient.get<NotificationApi[]>('/notifications');
        return data.map(fromApi);
    },
    async markRead(id: string): Promise<void> {
        await apiClient.patch(`/notifications/${id}/read`);
    },
    async markAllRead(): Promise<void> {
        await apiClient.patch('/notifications/read-all');
    },
    async remove(id: string): Promise<void> {
        await apiClient.delete(`/notifications/${id}`);
    },
};
