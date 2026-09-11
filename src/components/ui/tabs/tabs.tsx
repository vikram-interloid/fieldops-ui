'use client';

import {
    createContext,
    useContext,
    useState,
    type ReactNode,
} from 'react';

import { cn } from '@/lib/cn';

type TabsContextValue = {
    value: string;
    setValue: (value: string) => void;
};

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabs() {
    const ctx = useContext(TabsContext);
    if (!ctx) throw new Error('Tabs components must be used within <Tabs>');
    return ctx;
}

export function Tabs({
    defaultValue,
    value: controlledValue,
    onValueChange,
    children,
    className,
}: {
    defaultValue: string;
    /** Pass with `onValueChange` to drive the active tab from the parent. */
    value?: string;
    onValueChange?: (value: string) => void;
    children: ReactNode;
    className?: string;
}) {
    const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
    const isControlled = controlledValue !== undefined;
    const value = isControlled ? controlledValue : uncontrolledValue;

    const setValue = (next: string) => {
        if (!isControlled) setUncontrolledValue(next);
        onValueChange?.(next);
    };

    return (
        <TabsContext.Provider value={{ value, setValue }}>
            <div className={className}>{children}</div>
        </TabsContext.Provider>
    );
}

export function TabsList({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <div
            className={cn(
                'inline-flex flex-wrap gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1',
                className,
            )}
        >
            {children}
        </div>
    );
}

export function TabsTrigger({
    value,
    children,
}: {
    value: string;
    children: ReactNode;
}) {
    const { value: active, setValue } = useTabs();
    const isActive = active === value;
    return (
        <button
            type="button"
            onClick={() => setValue(value)}
            className={cn(
                'rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors',
                isActive
                    ? 'bg-[var(--primary)] text-white shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
            )}
        >
            {children}
        </button>
    );
}

export function TabsContent({
    value,
    children,
    className,
}: {
    value: string;
    children: ReactNode;
    className?: string;
}) {
    const { value: active } = useTabs();
    if (active !== value) return null;
    return <div className={className}>{children}</div>;
}
