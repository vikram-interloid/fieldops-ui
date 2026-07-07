'use client';

import { useState } from 'react';
import { CheckCheck, Pause, Play, PlayCircle } from 'lucide-react';

import type { WorkOrder } from '@/features/work-orders/data/work-orders';
import { useSlaStore } from '@/store/sla-store';
import { cn } from '@/lib/cn';

/** Compact SLA action buttons for a work order row. */
export function SlaControls({ workOrder }: { workOrder: WorkOrder }) {
    const action = useSlaStore((s) => s.action);
    const [busy, setBusy] = useState(false);

    const run = async (
        kind: 'respond' | 'resolve' | 'pause' | 'resume',
    ) => {
        setBusy(true);
        try {
            await action(kind, workOrder.id);
        } finally {
            setBusy(false);
        }
    };

    const resolved = Boolean(workOrder.resolvedAt);
    const paused = Boolean(workOrder.slaPausedAt);
    const responded = Boolean(workOrder.respondedAt);

    if (resolved) {
        return (
            <span className="text-xs text-[var(--text-secondary)]">Closed</span>
        );
    }

    const btn =
        'inline-flex h-7 items-center gap-1 rounded-md border border-[var(--border)] px-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)] disabled:opacity-50';

    return (
        <div className={cn('flex items-center gap-1.5', busy && 'opacity-60')}>
            {!responded && (
                <button
                    type="button"
                    disabled={busy}
                    onClick={() => run('respond')}
                    className={btn}
                >
                    <PlayCircle size={13} /> Respond
                </button>
            )}
            {responded && !paused && (
                <button
                    type="button"
                    disabled={busy}
                    onClick={() => run('pause')}
                    className={btn}
                >
                    <Pause size={13} /> Pause
                </button>
            )}
            {paused && (
                <button
                    type="button"
                    disabled={busy}
                    onClick={() => run('resume')}
                    className={btn}
                >
                    <Play size={13} /> Resume
                </button>
            )}
            <button
                type="button"
                disabled={busy}
                onClick={() => run('resolve')}
                className={btn}
            >
                <CheckCheck size={13} /> Resolve
            </button>
        </div>
    );
}
