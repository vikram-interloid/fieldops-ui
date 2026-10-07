import { create } from 'zustand';
import type { ToastItem, ToastOptions, ToastType } from './toast.types';

type ToastState = {
    toasts: ToastItem[];
    addToast: (toast: Omit<ToastItem, 'id' | 'createdAt'>) => string;
    removeToast: (id: string) => void;
    clearToasts: () => void;
};

let toastCounter = 0;

export const useToastStore = create<ToastState>()((set) => ({
    toasts: [],
    addToast: (toast) => {
        const id = `toast-${Date.now()}-${++toastCounter}`;
        const newToast: ToastItem = {
            ...toast,
            id,
            createdAt: Date.now(),
        };
        set((state) => ({
            // Keep at most 5 toasts visible at a time
            toasts: [newToast, ...state.toasts].slice(0, 5),
        }));
        return id;
    },
    removeToast: (id) => {
        set((state) => ({
            toasts: state.toasts.filter((t) => t.id !== id),
        }));
    },
    clearToasts: () => set({ toasts: [] }),
}));

function createToastFn(type: ToastType) {
    return (title: string, options?: ToastOptions) => {
        return useToastStore.getState().addToast({
            type,
            title,
            description: options?.description,
            duration: options?.duration ?? (type === 'error' ? 6000 : 4000),
            action: options?.action,
        });
    };
}

export const toast = {
    success: createToastFn('success'),
    error: createToastFn('error'),
    warning: createToastFn('warning'),
    info: createToastFn('info'),
    dismiss: (id?: string) => {
        if (id) {
            useToastStore.getState().removeToast(id);
        } else {
            useToastStore.getState().clearToasts();
        }
    },
};
