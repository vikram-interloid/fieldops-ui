import { create } from 'zustand';

import { notificationsService } from '@/services/notifications.service';

export type NotificationType = 'info' | 'success' | 'warning' | 'danger';

export type AppNotification = {
    id: string;
    title: string;
    message: string;
    type: NotificationType;
    time: string;
    read: boolean;
};

type NotificationsState = {
    items: AppNotification[];
    loading: boolean;
    error?: string;
    hydrated: boolean;
    fetch: () => Promise<void>;
    markRead: (id: string) => Promise<void>;
    markAllRead: () => Promise<void>;
    remove: (id: string) => Promise<void>;
};

export const useNotificationsStore = create<NotificationsState>()((set) => ({
    items: [],
    loading: false,
    hydrated: false,
    fetch: async () => {
        set({ loading: true, error: undefined });
        try {
            const items = await notificationsService.list();
            set({ items, loading: false, hydrated: true });
        } catch (e) {
            set({ loading: false, error: (e as Error).message });
        }
    },
    markRead: async (id) => {
        await notificationsService.markRead(id);
        set((state) => ({
            items: state.items.map((n) =>
                n.id === id ? { ...n, read: true } : n,
            ),
        }));
    },
    markAllRead: async () => {
        await notificationsService.markAllRead();
        set((state) => ({
            items: state.items.map((n) => ({ ...n, read: true })),
        }));
    },
    remove: async (id) => {
        await notificationsService.remove(id);
        set((state) => ({
            items: state.items.filter((n) => n.id !== id),
        }));
    },
}));
