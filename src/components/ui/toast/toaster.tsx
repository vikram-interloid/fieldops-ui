'use client';

import { useEffect } from 'react';
import {
    AlertCircle,
    AlertTriangle,
    CheckCircle2,
    Info,
    X,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { useToastStore } from './toast-store';
import type { ToastItem, ToastType } from './toast.types';

const TOAST_ICONS: Record<ToastType, typeof CheckCircle2> = {
    success: CheckCircle2,
    error: AlertCircle,
    warning: AlertTriangle,
    info: Info,
};

const TOAST_STYLES: Record<
    ToastType,
    {
        border: string;
        bg: string;
        iconColor: string;
    }
> = {
    success: {
        border: 'border-[color-mix(in_srgb,var(--success)_30%,var(--border))]',
        bg: 'bg-[color-mix(in_srgb,var(--surface)_94%,var(--success)_6%)]',
        iconColor: 'text-success',
    },
    error: {
        border: 'border-[color-mix(in_srgb,var(--danger)_30%,var(--border))]',
        bg: 'bg-[color-mix(in_srgb,var(--surface)_94%,var(--danger)_6%)]',
        iconColor: 'text-danger',
    },
    warning: {
        border: 'border-[color-mix(in_srgb,var(--warning)_30%,var(--border))]',
        bg: 'bg-[color-mix(in_srgb,var(--surface)_94%,var(--warning)_6%)]',
        iconColor: 'text-warning',
    },
    info: {
        border: 'border-[color-mix(in_srgb,var(--primary)_30%,var(--border))]',
        bg: 'bg-[color-mix(in_srgb,var(--surface)_94%,var(--primary)_6%)]',
        iconColor: 'text-primary',
    },
};

function ToastCard({ toast }: Readonly<{ toast: ToastItem }>) {
    const removeToast = useToastStore((s) => s.removeToast);
    const Icon = TOAST_ICONS[toast.type];
    const style = TOAST_STYLES[toast.type];

    useEffect(() => {
        if (!toast.duration || toast.duration <= 0) return;
        const timer = setTimeout(() => {
            removeToast(toast.id);
        }, toast.duration);
        return () => clearTimeout(timer);
    }, [toast.id, toast.duration, removeToast]);

    return (
        <div
            role="status"
            aria-live="polite"
            className={cn(
                'pointer-events-auto flex w-full items-start gap-3 rounded-2xl border p-4 shadow-[var(--shadow-hover)] backdrop-blur-md transition-all duration-200 animate-in fade-in slide-in-from-top-3',
                style.border,
                style.bg,
            )}
        >
            <Icon size={18} className={cn('mt-0.5 shrink-0', style.iconColor)} />

            <div className="min-w-0 flex-1 space-y-0.5">
                <p className="text-sm font-semibold text-(--text-primary)">
                    {toast.title}
                </p>
                {toast.description && (
                    <p className="text-xs leading-relaxed text-(--text-secondary)">
                        {toast.description}
                    </p>
                )}
                {toast.action && (
                    <div className="pt-1.5">
                        <button
                            type="button"
                            onClick={() => {
                                toast.action?.onClick();
                                removeToast(toast.id);
                            }}
                            className="rounded-lg bg-primary px-2.5 py-1 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                        >
                            {toast.action.label}
                        </button>
                    </div>
                )}
            </div>

            <button
                type="button"
                onClick={() => removeToast(toast.id)}
                aria-label="Close notification"
                className="shrink-0 rounded-lg p-1 text-(--text-secondary) transition-colors hover:bg-[color-mix(in_srgb,var(--text-secondary)_15%,transparent)] hover:text-(--text-primary)"
            >
                <X size={14} />
            </button>
        </div>
    );
}

export function Toaster() {
    const toasts = useToastStore((s) => s.toasts);

    if (toasts.length === 0) return null;

    return (
        <div
            aria-label="Notifications"
            className="pointer-events-none fixed top-4 right-4 z-[9999] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
        >
            {toasts.map((item) => (
                <ToastCard key={item.id} toast={item} />
            ))}
        </div>
    );
}
