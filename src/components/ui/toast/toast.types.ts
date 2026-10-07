export type ToastType = 'success' | 'error' | 'warning' | 'info';

export type ToastOptions = {
    description?: string;
    duration?: number;
    action?: {
        label: string;
        onClick: () => void;
    };
};

export type ToastItem = {
    id: string;
    type: ToastType;
    title: string;
    description?: string;
    duration: number;
    action?: {
        label: string;
        onClick: () => void;
    };
    createdAt: number;
};
